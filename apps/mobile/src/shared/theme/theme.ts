import { useSyncExternalStore } from "react";
import { Appearance, StyleSheet, useColorScheme } from "react-native";
import type { ImageStyle, TextStyle, ViewStyle } from "react-native";

import { COLORS } from "../config";
import type { Colors, ColorScheme } from "../config";
import { preferences } from "../lib/preferences";
import { createStore } from "../lib/store";

export type ThemeChoice = ColorScheme | "system";

const THEME_KEY = "theme";

const readChoice = (): ThemeChoice => {
  const stored = preferences.read(THEME_KEY);

  return stored === "dark" || stored === "light" ? stored : "system";
};

const themeChoice = createStore<ThemeChoice>(readChoice());

const apply = (choice: ThemeChoice): void => {
  Appearance.setColorScheme(choice === "system" ? "unspecified" : choice);
};

apply(themeChoice.get());

export const chooseTheme = (choice: ThemeChoice): void => {
  preferences.write(THEME_KEY, choice);
  apply(choice);
  themeChoice.set(choice);
};

export const useThemeChoice = (): ThemeChoice =>
  useSyncExternalStore(themeChoice.subscribe, themeChoice.get);

export const useScheme = (): ColorScheme =>
  useColorScheme() === "dark" ? "dark" : "light";

export const useColors = (): Colors => COLORS[useScheme()];

type NamedStyles<T> = { [Key in keyof T]: ImageStyle | TextStyle | ViewStyle };

export const createStyles = <T extends NamedStyles<T>>(
  build: (colors: Colors) => T & NamedStyles<T>
): (() => T) => {
  const sheets: Record<ColorScheme, T> = {
    dark: StyleSheet.create(build(COLORS.dark)),
    light: StyleSheet.create(build(COLORS.light)),
  };

  return () => sheets[useScheme()];
};

const HEX_ALPHA_MAX = 255;

export const withAlpha = (hex: string, alpha: number): string =>
  `${hex}${Math.round(alpha * HEX_ALPHA_MAX)
    .toString(16)
    .padStart(2, "0")}`;
