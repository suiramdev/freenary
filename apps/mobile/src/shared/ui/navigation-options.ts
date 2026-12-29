import type { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { Platform } from "react-native";

import { useColors } from "@/shared/theme";

import { FONT_FAMILY } from "./text";

type ScreenOptions = Exclude<
  NonNullable<ComponentProps<typeof Stack>["screenOptions"]>,
  (...args: never) => object
>;

const ANDROID_SHEET_RADIUS = 28;

const HALF_AND_FULL = [0.6, 1];

export const SHEET: ScreenOptions = {
  headerLargeTitle: false,
  headerTransparent: false,
  presentation: "formSheet",
  sheetAllowedDetents: HALF_AND_FULL,
  sheetCornerRadius:
    Platform.OS === "android" ? ANDROID_SHEET_RADIUS : undefined,
  sheetGrabberVisible: true,
};

export const TALL_SHEET: ScreenOptions = {
  ...SHEET,
  presentation: "modal",
};

export const TITLED_SHEET = Platform.OS === "android" ? TALL_SHEET : SHEET;

export const useStackOptions = (): ScreenOptions => {
  const colors = useColors();

  return {
    contentStyle: { backgroundColor: colors.nativeGround },
    headerBackButtonDisplayMode: "minimal",
    headerLargeTitleStyle: {
      color: colors.foreground,
      fontFamily: FONT_FAMILY.bold,
    },
    headerShadowVisible: false,
    headerStyle:
      Platform.OS === "android"
        ? { backgroundColor: colors.nativeGround }
        : undefined,
    headerTintColor: colors.foreground,
    headerTitleStyle: {
      color: colors.foreground,
      fontFamily: FONT_FAMILY.semibold,
    },
  };
};
