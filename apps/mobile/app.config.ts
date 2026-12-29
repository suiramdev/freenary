import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ExpoConfig } from "expo/config";
import {
  AndroidConfig,
  withAndroidColors,
  withAndroidColorsNight,
  withAndroidStyles,
  withAppDelegate,
  withDangerousMod,
} from "expo/config-plugins";
import type { ConfigPlugin } from "expo/config-plugins";

import manifest from "./package.json" with { type: "json" };

const APP_ID = "app.freenary.mobile";
const GROUND = { dark: "#0a0a0a", light: "#f4f4f4" };

const FONTS = [
  "./assets/fonts/AlloRound-Regular.ttf",
  "./assets/fonts/AlloRound-Medium.ttf",
  "./assets/fonts/AlloRound-SemiBold.ttf",
  "./assets/fonts/AlloRound-Bold.ttf",
];

const TINT = "#db2777";
const TINT_ON_DARK = "#fb64b6";
const TINT_COLOR = "tint";

const ALERT = "Alert";
const ALERT_BUTTON = "AlertButton";
const ALERT_SHAPE = "alert_shape";

const ALERT_SHAPE_XML = `<?xml version="1.0" encoding="utf-8"?>
<inset xmlns:android="http://schemas.android.com/apk/res/android" android:inset="16dp">
  <shape android:shape="rectangle">
    <corners android:radius="28dp" />
    <solid android:color="?android:attr/colorBackgroundFloating" />
  </shape>
</inset>
`;

const ALERT_STYLES = [
  {
    items: {
      "android:letterSpacing": "0",
      "android:textAllCaps": "false",
      "android:textColor": `@color/${TINT_COLOR}`,
      "android:textSize": "15sp",
    },
    parent: {
      name: ALERT_BUTTON,
      parent: "Widget.AppCompat.Button.ButtonBar.AlertDialog",
    },
  },
  {
    items: {
      "android:windowBackground": `@drawable/${ALERT_SHAPE}`,
      buttonBarButtonStyle: `@style/${ALERT_BUTTON}`,
    },
    parent: { name: ALERT, parent: "ThemeOverlay.AppCompat.Dialog.Alert" },
  },
  {
    items: {
      alertDialogTheme: `@style/${ALERT}`,
      colorAccent: `@color/${TINT_COLOR}`,
    },
    parent: AndroidConfig.Styles.getAppThemeGroup(),
  },
];

const withAndroidTint: ConfigPlugin = (app) =>
  withAndroidStyles(app, (styles) => {
    for (const { items, parent } of ALERT_STYLES) {
      for (const [name, value] of Object.entries(items)) {
        styles.modResults = AndroidConfig.Styles.assignStylesValue(
          styles.modResults,
          { add: true, name, parent, value }
        );
      }
    }

    return styles;
  });

const withAndroidTintColor: ConfigPlugin = (app) =>
  withAndroidColorsNight(
    withAndroidColors(app, (colors) => {
      colors.modResults = AndroidConfig.Colors.assignColorValue(
        colors.modResults,
        { name: TINT_COLOR, value: TINT }
      );

      return colors;
    }),
    (colors) => {
      colors.modResults = AndroidConfig.Colors.assignColorValue(
        colors.modResults,
        { name: TINT_COLOR, value: TINT_ON_DARK }
      );

      return colors;
    }
  );

const withAndroidAlertShape: ConfigPlugin = (app) =>
  withDangerousMod(app, [
    "android",
    async (project) => {
      const folder = path.join(
        project.modRequest.platformProjectRoot,
        "app/src/main/res/drawable"
      );

      await mkdir(folder, { recursive: true });
      await writeFile(path.join(folder, `${ALERT_SHAPE}.xml`), ALERT_SHAPE_XML);

      return project;
    },
  ]);

const ACCENT_COLOR = "AccentColor";

const ACCENT_COLOR_SET = {
  colors: [
    {
      color: {
        "color-space": "srgb",
        components: {
          alpha: "1.000",
          blue: "0x77",
          green: "0x27",
          red: "0xDB",
        },
      },
      idiom: "universal",
    },
  ],
  info: { author: "expo", version: 1 },
};

const withIosTint: ConfigPlugin = (app) =>
  withDangerousMod(app, [
    "ios",
    async (project) => {
      const folder = path.join(
        project.modRequest.platformProjectRoot,
        String(project.modRequest.projectName),
        "Images.xcassets",
        `${ACCENT_COLOR}.colorset`
      );

      await mkdir(folder, { recursive: true });
      await writeFile(
        path.join(folder, "Contents.json"),
        JSON.stringify(ACCENT_COLOR_SET, null, 2)
      );

      return project;
    },
  ]);

const LAUNCH = "    let delegate = ReactNativeDelegate()\n";

const NO_URL_CACHE =
  "    URLCache.shared = URLCache(memoryCapacity: 0, diskCapacity: 0)\n";

const withoutIosUrlCache: ConfigPlugin = (app) =>
  withAppDelegate(app, (delegate) => {
    const { contents } = delegate.modResults;

    if (!contents.includes(LAUNCH)) {
      throw new Error(
        "AppDelegate changed: the app must still turn off URLCache, which keeps the server's answers unencrypted"
      );
    }

    if (!contents.includes(NO_URL_CACHE)) {
      delegate.modResults.contents = contents.replace(
        LAUNCH,
        `${NO_URL_CACHE}${LAUNCH}`
      );
    }

    return delegate;
  });

const config: ExpoConfig = {
  android: {
    adaptiveIcon: {
      backgroundColor: "#ffffff",
      foregroundImage: "./assets/icon-foreground.png",
      monochromeImage: "./assets/icon-foreground.png",
    },
    allowBackup: false,
    package: APP_ID,
  },
  backgroundColor: GROUND.light,
  experiments: { reactCompiler: true, typedRoutes: true },
  icon: "./assets/icon.png",
  ios: {
    bundleIdentifier: APP_ID,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      CFBundleAllowMixedLocalizations: true,
      CFBundleLocalizations: ["en", "fr"],
      NSAccentColorName: ACCENT_COLOR,
      NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
      NSLocalNetworkUsageDescription:
        "Freenary connects to the server you choose, which can be on your local network.",
    },
    supportsTablet: false,
  },
  locales: { fr: "./assets/locales/fr.json" },
  name: "Freenary",
  orientation: "portrait",
  plugins: [
    ["expo-router", { root: "src/app/routes" }],
    ["expo-build-properties", { android: { usesCleartextTraffic: true } }],
    ["expo-font", { fonts: FONTS }],
    [
      "expo-secure-store",
      { configureAndroidBackup: true, faceIDPermission: false },
    ],
    ["expo-sqlite", { useSQLCipher: true }],
    [
      "expo-splash-screen",
      {
        backgroundColor: GROUND.light,
        dark: { backgroundColor: GROUND.dark },
        image: "./assets/splash.png",
        imageWidth: 96,
      },
    ],
    "expo-localization",
    "expo-web-browser",
    "expo-sharing",
  ],
  primaryColor: TINT,
  scheme: "freenary",
  slug: "freenary",
  userInterfaceStyle: "automatic",
  version: manifest.version,
};

const withIosNative: ConfigPlugin = (app) =>
  withoutIosUrlCache(withIosTint(app));

const withAndroidNative: ConfigPlugin = (app) =>
  withAndroidAlertShape(withAndroidTintColor(withAndroidTint(app)));

export default withAndroidNative(withIosNative(config));
