import type { ExpoConfig } from "expo/config";
import { AndroidConfig, withAndroidStyles } from "expo/config-plugins";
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

const withAndroidTint: ConfigPlugin = (app) =>
  withAndroidStyles(app, (styles) => {
    styles.modResults = AndroidConfig.Styles.assignStylesValue(
      styles.modResults,
      {
        add: true,
        name: "colorAccent",
        parent: AndroidConfig.Styles.getAppThemeGroup(),
        value: TINT,
      }
    );

    return styles;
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

export default withAndroidTint(config);
