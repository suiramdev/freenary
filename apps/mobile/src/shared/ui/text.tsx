import { Text as NativeText } from "react-native";
import type { TextProps as NativeTextProps, TextStyle } from "react-native";

import { ON_HERO, useColors } from "@/shared/theme";
import type { Colors } from "@/shared/theme";

const SIZES = {
  body: { fontSize: 16, lineHeight: 21 },
  callout: { fontSize: 15, lineHeight: 20 },
  figure: { fontSize: 22, letterSpacing: -0.22, lineHeight: 28 },
  footnote: { fontSize: 13, lineHeight: 18 },
  headline: { fontSize: 17, lineHeight: 22 },
  largeTitle: { fontSize: 33, letterSpacing: -0.5, lineHeight: 40 },
  money: { fontSize: 44, letterSpacing: -1.1, lineHeight: 50 },
  paragraph: { fontSize: 16, lineHeight: 23 },
  section: { fontSize: 20, letterSpacing: -0.1, lineHeight: 26 },
  small: { fontSize: 14, lineHeight: 19 },
  tab: { fontSize: 11, lineHeight: 14 },
  title: { fontSize: 26, letterSpacing: -0.26, lineHeight: 32 },
} as const satisfies Record<string, TextStyle>;

export const FONT_FAMILY = {
  bold: "AlloRound-Bold",
  medium: "AlloRound-Medium",
  regular: "AlloRound-Regular",
  semibold: "AlloRound-SemiBold",
} as const;

const MAX_SCALE = 1.6;

export type TextSize = keyof typeof SIZES;

export type TextWeight = keyof typeof FONT_FAMILY;

export type TextTone =
  | "default"
  | "destructive"
  | "inverse"
  | "muted"
  | "onHero"
  | "success"
  | "tint"
  | "warning";

const toneColor = (tone: TextTone, colors: Colors): string =>
  ({
    default: colors.foreground,
    destructive: colors.destructive,
    inverse: colors.background,
    muted: colors.mutedForeground,
    onHero: ON_HERO,
    success: colors.success,
    tint: colors.nativeTint,
    warning: colors.warningInk,
  })[tone];

const PLAIN: TextStyle["fontVariant"] = ["stylistic-two", "stylistic-three"];
const TABULAR: TextStyle["fontVariant"] = [...PLAIN, "tabular-nums"];

export interface TextProps extends NativeTextProps {
  size?: TextSize;
  tabular?: boolean;
  tone?: TextTone;
  weight?: TextWeight;
}

export const Text = ({
  size = "body",
  style,
  tabular = false,
  tone = "default",
  weight = "regular",
  ...props
}: TextProps) => {
  const colors = useColors();

  return (
    <NativeText
      maxFontSizeMultiplier={MAX_SCALE}
      style={[
        SIZES[size],
        {
          color: toneColor(tone, colors),
          fontFamily: FONT_FAMILY[weight],
          fontVariant: tabular ? TABULAR : PLAIN,
        },
        style,
      ]}
      {...props}
    />
  );
};
