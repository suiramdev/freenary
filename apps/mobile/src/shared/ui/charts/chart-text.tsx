import { StyleSheet } from "react-native";
import type { TextStyle } from "react-native";

import { Text } from "../text";
import type { TextTone, TextWeight } from "../text";

const MAX_SCALE = 1.2;

const styles = StyleSheet.create({
  text: { fontSize: 12, lineHeight: 16 },
});

export const ChartText = ({
  align = "left",
  children,
  style,
  tone = "muted",
  weight = "regular",
}: {
  align?: "center" | "left" | "right";
  children: string;
  style?: TextStyle;
  tone?: TextTone;
  weight?: TextWeight;
}) => (
  <Text
    maxFontSizeMultiplier={MAX_SCALE}
    numberOfLines={1}
    style={[styles.text, { textAlign: align }, style]}
    tabular
    tone={tone}
    weight={weight}
  >
    {children}
  </Text>
);
