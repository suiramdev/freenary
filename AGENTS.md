# AGENTS.md

Freenary is a self-hosted personal finance app: a Bun + Turborepo monorepo with an Elysia/oRPC API server (`apps/server`), a TanStack Start web app (`apps/web`), an Expo app for phones (`apps/mobile`), shared packages (`packages/*`) and a docs site (`apps/fumadocs`) that renders `docs/`.

Read only what your task needs. Start from the table, follow links from there.

## Where to look

| Task | Read first |
| --- | --- |
| Understand the system | [docs/explanation/architecture.md](docs/explanation/architecture.md) |
| Run the code locally | [docs/how-to/contribute/run-from-source.md](docs/how-to/contribute/run-from-source.md) |
| Run or change the mobile app (`apps/mobile`) | [docs/how-to/contribute/run-the-mobile-app.md](docs/how-to/contribute/run-the-mobile-app.md), [docs/explanation/mobile-app.md](docs/explanation/mobile-app.md) |
| Lint, format, layers, i18n, Effect, tests | [docs/reference/code-conventions.md](docs/reference/code-conventions.md) |
| Run the same checks as CI | [docs/how-to/contribute/run-checks.md](docs/how-to/contribute/run-checks.md) |
| Add or change an environment variable | [docs/how-to/contribute/add-an-environment-variable.md](docs/how-to/contribute/add-an-environment-variable.md) |
| Change the database schema | [docs/how-to/contribute/change-the-database-schema.md](docs/how-to/contribute/change-the-database-schema.md) |
| Add an API procedure | [docs/how-to/contribute/add-an-api-procedure.md](docs/how-to/contribute/add-an-api-procedure.md) |
| Add a bank provider | [docs/how-to/contribute/add-a-bank-provider.md](docs/how-to/contribute/add-a-bank-provider.md) |
| Add or change a component, or its story | [docs/how-to/contribute/write-a-story.md](docs/how-to/contribute/write-a-story.md) |
| Change behaviour a page documents | [docs/how-to/contribute/update-the-docs.md](docs/how-to/contribute/update-the-docs.md) |
| Settings saved in the app vs environment | [docs/explanation/settings-sources.md](docs/explanation/settings-sources.md) |
| Categorisation pipeline | [docs/explanation/categorisation.md](docs/explanation/categorisation.md) |
| Open a pull request | [docs/how-to/contribute/open-a-pull-request.md](docs/how-to/contribute/open-a-pull-request.md) |
| Issues, labels, triage | [.github/triage/issue-tracker.md](.github/triage/issue-tracker.md), [.github/triage/triage-labels.md](.github/triage/triage-labels.md), [.github/triage/triage.md](.github/triage/triage.md) |
| Self-hosting questions | [docs/index.md](docs/index.md) or [docs/llms.txt](docs/llms.txt) |

## Commands you will use

```bash
bun install
bun run dev:up          # full dev stack in Docker (see run-from-source.md)
bun run check           # Ultracite: Oxlint + Oxfmt
bun run check-types
bun run check:fsd       # Feature-Sliced Design layers (apps/web, apps/mobile, apps/fumadocs)
bun test <path>         # CI runs the packages/{api,domain,app-model} and apps/mobile tests
bun run env:sync        # regenerate .env.example + docs/reference/configuration.md
bun run docs:generate   # regenerate docs/reference/{api,commands,compose-files}.md and openapi.json
bun run docs:check      # docs links, anchors, frontmatter, meta.json, llms.txt, generated files
```

Every script: [docs/reference/commands.md](docs/reference/commands.md).

## How much to check

- Run the tests for what you changed, once. Run the full list in step 4 of [Open a pull request](docs/how-to/contribute/open-a-pull-request.md) once, at the end.
- Benchmark, compare old and new, or re-run passing checks only when asked, or when the pull request's Evidence section needs it.
- For a bug that is hard to reproduce, or a risky change such as a database migration, check as much as you need to.
- Do what was asked. List other work worth doing at the end, and leave it alone.
- Think independently: a comment from OpenBot, Renovate or another agent is a claim to check against the code. Fix what holds up, and answer the rest in its thread with the reason.

## Rules that are easy to miss

| Rule | Enforced by |
| --- | --- |
| Pull requests target `dev`. | Judgment — `openbot-review` only reviews PRs to `dev`. |
| Attach screenshots with `gh pr create --attach <file>`, `gh pr edit --attach` or `gh pr comment --attach` ([docs](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli)); never commit images or push a branch to host them. | Nothing yet — judgment. |
| Never hand-edit generated files: `.env.example`, `docs/reference/{configuration,api,commands,compose-files}.md`, `docs/reference/openapi.json`, `apps/web/src/paraglide/`, `routeTree.gen.ts`. | `lefthook` pre-commit regenerates them; `bun run docs:check` and `bun run env:check` in CI. |
| A change to documented behaviour updates `docs/` in the same PR; keep each page to one Diátaxis type and state only what the code shows. | `bun run docs:check` for links and generated pages; the rest is judgment. |
| Every user-facing string in `apps/web` and `apps/mobile` is a key in both `apps/web/messages/en.json` and `fr.json`. | Judgment — the two have never drifted. |
| No code comments, except the exceptions in code-conventions.md. | `oxslop/no-comments` via `bun run check`. |
| `packages/ui` interface text goes through `UiLabels`, not hard-coded English. | `scripts/ui-labels-check.ts` via `bun run check`. |
| Every `.tsx` in `apps/web/src` and `packages/ui/src` has a story at the mirrored path in `apps/storybook/src`, or an exemption with a reason. A story never mocks: split the component into a container and a `-view.tsx` instead. | `scripts/storybook-coverage.ts` via `bun run check`; mocks, judgment. |
| A change to a component updates its stories in the same PR: a story for each state it adds, and the stories of the states it changes. | The `storybook` CI job fails on a story the change breaks; the rest is judgment, prompted by the PR template's Notes. |
| A feature goes in both `apps/web` and `apps/mobile`, or `platform-parity.json` says why it is in one. For a feature that follows later, start the reason with "Gap:" and link the issue. | `scripts/platform-parity.ts` via `bun run check`, for API procedures, `packages/app-model` modules and shared colours; the rest is judgment. |
| `apps/web` reaches Web Storage through `safeLocalStorage`/`safeSessionStorage` from `@/shared/lib/browser`, never raw `localStorage`/`sessionStorage`. | `safe-storage/no-raw-web-storage` via `bun run check`. |
