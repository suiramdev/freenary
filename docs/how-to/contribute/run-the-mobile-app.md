---
title: Run the mobile app
description: Build the phone app and run it in the iOS Simulator or an Android emulator against a local instance.
---

This page helps you build `apps/mobile`, the Freenary app for iPhone and Android, and sign in to an instance running on your machine. The app is not on the App Store or Google Play, so building it is the only way to run it. To learn how it works, see [How the mobile app works](../../explanation/mobile-app.md).

## Before you start

- A clone of the repository with `bun install` done, as in [Run from source](run-from-source.md).
- A running instance with its setup finished and at least one account. The [mock bank](run-from-source.md#use-the-mock-bank) gives it data.
- For iOS: a Mac with Xcode and CocoaPods.
- For Android: JDK 17, the Android SDK with `ANDROID_HOME` set, and an emulator.

## Steps

1. Go to the app's folder:

   ```bash
   cd apps/mobile
   ```

2. Compile the texts. The app reads the web app's `apps/web/messages/en.json` and `fr.json`:

   ```bash
   bun run messages
   ```

3. Build and open the app. The first build takes several minutes. It creates the `ios/` or `android/` folder from `app.config.ts`; Git ignores both, so change `app.config.ts` rather than the files in them:

   ```bash
   bun run ios
   bun run android
   ```

   Later, `bun run dev` starts Metro, the JavaScript bundler, for an app that is already installed. Build again after you change `app.config.ts` or a package with native code.

4. Type the web address of your instance on **Connect to your server**:

   | Where the app runs | Address of an instance on port 3001 |
   | --- | --- |
   | iOS Simulator | `http://localhost:3001` |
   | Android emulator | `http://localhost:3001`, after `adb reverse tcp:3001 tcp:3001` |

   The app warns that an `http://` address is not encrypted. Tap **Connect anyway**.

5. Sign in with an account of the instance.

6. To add or change a text, edit both `apps/web/messages/en.json` and `apps/web/messages/fr.json`, then run `bun run messages`. A text only the app shows has a key that starts with `mobile_`.

7. Run the checks of the app from its folder:

   ```bash
   bun run check-types
   bun run lint:fsd
   bun run test
   bun run export
   ```

   `export` bundles the JavaScript of both platforms into `dist/`, without building a native app.

## Check that it works

The app opens on **Home** with the balances of the account you signed in with.

## If something goes wrong

- **Can't reach this server** → the phone or emulator cannot open the address. Open it in the browser of that same device. On Android, run the `adb reverse` command of step 4 again: it is lost when the emulator restarts.
- **Finish setup on the web** → the instance has no finished setup. Open it in a browser and complete the setup screen.
- Metro prints `Unable to resolve` for a file you added → stop `bun run dev` and start it again.
- `pod install` fails with `Unicode Normalization not appropriate for ASCII-8BIT` → run `export LANG=en_US.UTF-8` and build again.

## Related

- [How the mobile app works](../../explanation/mobile-app.md)
- [Run the checks](run-checks.md)
- [Code conventions](../../reference/code-conventions.md)
