---
title: Architecture
description: How the services, apps and packages fit together.
---

This page describes what runs when you start Freenary, how a request travels through it, and how the source code is split. It describes the code as it is; it does not give reasons for the choices.

## The running services

The Compose files ([`docker-compose.yml`](https://github.com/suiramdev/freenary/blob/dev/docker-compose.yml) and [`deploy/docker-compose.yml`](https://github.com/suiramdev/freenary/blob/dev/deploy/docker-compose.yml)) start four services. [Compose files](../reference/compose-files.md) lists their exact settings.

| Service | Image | Role |
| --- | --- | --- |
| `postgres` | `postgres:18` | The only place Freenary keeps data. The data lives in the `freenary_postgres_data` volume. |
| `migrate` | `ghcr.io/suiramdev/freenary-server` | Runs `bun x prisma migrate deploy` once, then exits. `server` starts only after it exits successfully. |
| `server` | `ghcr.io/suiramdev/freenary-server` | The API server, listening on port `3000` inside the Docker network. The Compose files publish no port for it. |
| `web` | `ghcr.io/suiramdev/freenary-web` | The web app on port `3001`. It renders the pages and forwards API requests to `server`. |

Each service waits for the one before it: `migrate` waits for a healthy `postgres`, `server` waits for both, and `web` waits for a healthy `server`. The `server` and `web` healthchecks fetch `/` on their own port, and the one of `server` fails while PostgreSQL does not answer.

## One address for the browser

The browser only ever talks to `web`. The web app's request handler ([`apps/web/src/server.ts`](https://github.com/suiramdev/freenary/blob/dev/apps/web/src/server.ts)) checks each request path. Requests under these paths go to the API server at `SERVER_URL` (`http://server:3000` in the Compose files):

- `/api/auth` — sign-in, sign-up and sessions
- `/rpc` — the calls the web app makes for its data
- `/ai/chat` — the assistant
- `/api-reference` — the OpenAPI version of the API and its interactive reference
- `/mcp` — the MCP server that AI agents connect to

Every other path is a page that the web app renders. When it renders a page, the web app's own server also calls the API at `SERVER_URL`.

Because of this forwarding, `BETTER_AUTH_URL` (the API's public address) and `CORS_ORIGIN` (the web app's public address) hold the same value in the default setup. The forwarder replaces the caller's `X-Forwarded-For` header with the address of the connection. When that connection comes from an address listed in `TRUSTED_PROXIES`, it uses the caller address that the proxy reported instead. When every address it was given is in `TRUSTED_PROXIES`, it keeps the address of the connection, which a caller cannot forge. It gives up after 9 seconds and answers `502 Bad Gateway`.

The API server applies the same rule to every request it receives, so it also holds when it is reachable on its own origin. It keeps the `X-Forwarded-For` header only when the connection comes from a private or loopback address, such as the web app on the compose network, or from an address listed in `TRUSTED_PROXIES`. It then reads the header from the right, past those addresses. From any other address, the connection's own address replaces the header. A host on the same private network that reaches the API server's port directly can still choose its address.

```text
browser ──► [reverse proxy, optional] ──► web :3001 ──► server :3000 ──► postgres :5432
                                             │                │
                                             └ renders pages  ├► bank provider (Powens or Enable Banking)
                                                              ├► email provider (Resend or SMTP), optional
                                                              ├► assistant model, optional
                                                              └► transaction classifier, optional
```

## The API server

The API server ([`apps/server/src/index.ts`](https://github.com/suiramdev/freenary/blob/dev/apps/server/src/index.ts)) is an [Elysia](https://elysiajs.com/) app running on [Bun](https://bun.sh/). It serves:

- **`/api/auth/*`** through [better-auth](https://www.better-auth.com/), which handles accounts, sessions, passkeys, two-factor codes and the optional Google, Apple and OIDC sign-in.
- **`/rpc/*`** and **`/api-reference/*`**: the same procedures through two [oRPC](https://orpc.unnoq.com/) handlers. `/rpc` uses oRPC's own protocol and a CSRF check. `/api-reference` is the OpenAPI version. [API](../reference/api.md) lists every procedure.
- **`POST /ai/chat`**: the assistant.
- **`POST /mcp`**: the [MCP server](../reference/mcp-server.md), which gives AI agents the assistant's tools and the actions a person takes in the app. It answers only an API key.
- **`GET /`**: for healthchecks. It answers `OK` when PostgreSQL answers a query within 3 seconds, and `503` otherwise.

At startup it checks its environment against the schema in `packages/env/src/schema.ts` and stops if a value is wrong, then reads settings saved from the app (see [Where settings come from](settings-sources.md)). It encrypts any bank provider token still stored in plain text, and only then accepts requests. It also checks for a newer release, as described in [Update notice](#update-notice).

### Background sync

Besides the syncs a member starts, with **Sync transactions**, by connecting a bank or through the `sync_accounts` MCP tool, the server syncs each active bank connection on its own. Every 5 minutes it looks for the connections whose provider's interval has passed both since their last successful sync and since the last background sync it started for them, and starts a sync for at most 20 of them, oldest first. The operator sets the interval per provider, in **Bank provider** on the setup screen or in **Settings** › **Server**, or in `.env`. `0` turns the background sync off for that provider:

| Provider | Setting | Default | Allowed | Why |
| --- | --- | --- | --- | --- |
| Powens | `POWENS_BACKGROUND_SYNC_MINUTES` | 60 | `0`, or 15 to 10080 | Freenary reads the data Powens already holds, so a sync sends no request to the bank. Powens refreshes each connection with the bank on its own schedule. |
| Enable Banking | `ENABLE_BANKING_BACKGROUND_SYNC_MINUTES` | 480 | `0`, or 360 to 10080 | Every request goes to the bank, without the member present. PSD2 lets a bank cap such requests at 4 a day per account; the default of three background syncs a day leaves room for one the member starts. |
| Mock | none | 15 |  | Development only. |
| Manual accounts | none | never |  | Nothing to fetch. |

Like every saved setting, a changed interval takes effect after the server restarts ([Where settings come from](settings-sources.md)).

A background sync is the same run as the one **Sync transactions** starts for that connection: it imports, categorises, then raises the notifications. It starts only when the member has no sync or categorisation run in progress, and a sync the member starts resets the interval. A connection whose sync fails is tried again after a full interval, and an `EXPIRED` connection is skipped until the member reconnects it. Freenary uses no webhook from either provider, so the server needs no public address for it.

> **TODO (unverified):** how often Powens refreshes a connection with the bank by default, and the delay between a card payment and its appearance at Powens and at Enable Banking.

### Shutdown

On `SIGTERM`, which `docker compose stop` sends, or `SIGINT`, the server stops accepting requests and stops its scheduled checks, including the background sync. From then on it starts no new bank sync or categorisation run, including the categorisation that normally follows a sync. It waits up to 8 seconds for the requests, bank syncs and categorisation runs in progress. A sync or a run that takes longer is interrupted and recorded as failed, so the next one can start right away. The server then closes its database connections and exits. Compose kills a container that is still running 10 seconds after `SIGTERM`.

### Update notice

The server asks GitHub for the newest Freenary release once at start and then every 24 hours. When it is newer than the running version, the operator sees **Freenary v1.2.0 is available** at the top of every page, with **Release notes** and **How to update**, and **Update available: v1.2.0** in the account menu. Other members see nothing. The close button, **Dismiss the notice for v1.2.0**, hides the notice in that browser until a newer release comes out.

After the instance moves to a newer stable version, every signed-in user sees **Freenary was updated to v1.2.0** at the top of every page, with **See what's new**, which opens the release notes of that version. Opening the link or pressing **Dismiss the update notice for v1.2.0** hides it in that browser until the next update. The browser remembers the last version it saw: on a first visit it records the running version and shows nothing, and it shows nothing when the instance goes back to an older version. When both notices apply, the updated notice shows first, and the available notice follows once it is closed.

The check needs a server image built from a release, which knows its version through `FREENARY_BUILD_VERSION`. Images tagged `main`, `dev` or `sha-…` show no notice. `FREENARY_UPDATE_CHECK=false` turns the check off, and the server then sends no request to GitHub.

## The web app

The web app (`apps/web`) is a [TanStack Start](https://tanstack.com/start) app built with Vite and served by Bun. It ships in English and French. It learns the browser-facing API address at request time from `PUBLIC_SERVER_URL`, so one image works at any address.

## The mobile app

The mobile app (`apps/mobile`) is an [Expo](https://expo.dev) app for iOS and Android. It is one more client of the web address, like the browser. See [How the mobile app works](mobile-app.md).

## The source code

The repository is a Bun workspace managed with Turborepo.

| Folder | Package | Contents |
| --- | --- | --- |
| `apps/server` | `server` | The API server entry point. |
| `apps/web` | `web` | The web app. |
| `apps/mobile` | `@freenary/mobile` | The iOS and Android app. |
| `apps/fumadocs` | `fumadocs` | The documentation site. It renders the `docs/` folder. |
| `apps/storybook` | `@freenary/storybook` | The Storybook of every component in `apps/web` and `packages/ui`, and their browser tests. |
| `packages/domain` | `@freenary/domain` | The logic the server and both apps share: categories, budget months, money, version checks. It needs no server and no browser. |
| `packages/app-model` | `@freenary/app-model` | The calculations behind the screens, shared by the web and mobile apps. It contains no interface text. |
| `packages/api` | `@freenary/api` | The oRPC routers, bank providers (`powens`, `enable-banking`, `mock`, and `manual` for accounts entered by hand), categorisation and the assistant. |
| `packages/auth` | `@freenary/auth` | The better-auth setup. |
| `packages/db` | `@freenary/db` | The Prisma schema (`prisma/schema/*.prisma`), migrations and client. |
| `packages/email` | `@freenary/email` | The Resend and SMTP email adapters. |
| `packages/env` | `@freenary/env` | The environment schemas for the server and the web app. |
| `packages/instance-config` | `@freenary/instance-config` | Settings saved from the app, the first-run claim, and the list of integrations the setup screen shows. |
| `packages/ui` | `@freenary/ui` | Shared React components. |
| `packages/config` | `@freenary/config` | The shared TypeScript base configuration. |

The dependencies point one way: `apps/server` uses `api`, `auth`, `db`, `env` and `instance-config`. `api` uses `auth`, `db`, `domain`, `email`, `env` and `instance-config`. `domain` uses none of them, and `app-model` uses `domain`, with types from `api` and `ui`. `apps/web` uses `api` (for types and the assistant's prompt and tools), `app-model`, `domain`, `env` and `ui`. `apps/mobile` uses `app-model`, `domain`, `ui` (for its avatar and icon data) and types from `api`. `apps/storybook` imports the source of `apps/web` and `ui`.

## Related

- [First run and the operator](first-run-and-operator.md)
- [Where settings come from](settings-sources.md)
- [How transactions get categories](categorisation.md)
- [Container images](../reference/images.md)
