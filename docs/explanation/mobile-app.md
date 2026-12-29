---
title: How the mobile app works
description: What the phone app shares with the web app, how it connects to an instance, and what it keeps on the phone.
---

The mobile app (`apps/mobile`) is a client of a self-hosted instance, like the web app. It stores no account of its own: everything it shows comes from the server you connect it to. It is built with Expo and React Native, for iOS and Android, in English and French.

## Connecting to an instance

The app needs one address: the one you open in your browser. The web app forwards `/api/auth`, `/rpc` and `/ai/chat` to the API server, so the phone reaches everything through it.

Before it shows the sign-in form, the app checks three things:

1. The server answers.
2. The versions fit. The public `instance.version` procedure returns the version of the server and the oldest app it accepts. The app also has an oldest server it accepts. Both limits are in `packages/domain/src/mobile-app.ts`. A server built from source has no version and is accepted.
3. The instance is set up. The first setup stays in the web app.

Connecting also forgets any session left on the phone. iOS keeps the keychain when an app is deleted, so a reinstalled app would otherwise open the previous account, or send its session to a different server.

An `http://` address works after a warning, because many instances run on a home network without a certificate. That is why the iOS and Android builds allow connections that are not encrypted.

## Signing in

Members sign in with their password, a second factor, or a provider such as Google. A provider opens in the system's browser sheet and comes back to the app through a `freenary://` link. The server trusts that origin because of `MOBILE_APP_ORIGIN` in `packages/auth/src/index.ts`.

The app does not offer passkeys. The system only lets an app use passkeys for web domains named when the app was built, and each instance has its own domain.

## Connecting a bank

A member picks the bank in the app, then approves the access on the bank's pages in the system's browser sheet. The bank always answers at the web address of the instance, under `/callback/<provider>`, so an operator has no extra redirect address to declare. The signed state of the request says that it came from the app. The web page then passes the bank's answer on to `freenary://bank-callback/<provider>`, and the app completes the connection with its own session.

## What stays on the phone

| Kept | Where | Until |
| --- | --- | --- |
| The session cookie | Keychain on iOS, encrypted preferences on Android, never in a backup | Sign-out, or when the server ends the session |
| The last answers of the server | A SQLite database encrypted with SQLCipher; its key is in the keychain | 7 days, sign-out, a change of server, or **Clear the saved copy** in **Settings** |
| The server address, language and theme | The app's preferences | You change them |

Nothing else on the phone keeps the answers of the server. iOS and Android would each store them, unencrypted, in a cache of their own. `app.config.ts` turns that cache off on iOS, and every request asks for `no-store`, which Android follows.

When the server does not answer, the app shows the last answers with a note that the server is unreachable. Signing out erases them even if the server cannot be reached. In that case the session stays open on the server until you end it from another device, and the app says so.

## What it shares with the web app

| Shared | Package |
| --- | --- |
| Categories, budget months, money, filters, version checks | `packages/domain` |
| Calculations and lists behind the screens | `packages/app-model` |
| Texts | `apps/web/messages` |
| Types of the API | `packages/api`, as types only |

The components of `packages/ui` need a browser, so the app has its own in `apps/mobile/src/shared/ui`, with the same names and colours. The system draws the tab bar, titles, sheets, menus and form controls. Charts use `react-native-svg`.

## What it does not do

- No push notifications. Freenary has no service to send them, so notifications appear inside the app.
- No server settings. Operators change them in the web app.
- No assistant models that run on the device. The app uses the model of the server or a connected subscription. See [How the assistant finds a model](assistant.md).

## Related

- [Run the mobile app](../how-to/contribute/run-the-mobile-app.md)
- [Architecture](architecture.md)
- [Sign-in and email](sign-in-and-email.md)
