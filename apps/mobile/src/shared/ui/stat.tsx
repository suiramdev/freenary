import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Text } from "./text";

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.group,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  stat: { gap: 2 },
});

export const Stat = ({
  label,
  note,
  style,
  surface = "card",
  tone = "default",
  value,
}: {
  label: string;
  note?: string;
  style?: StyleProp<ViewStyle>;
  surface?: "card" | "plain";
  tone?: "default" | "good" | "over";
  value: string;
}) => {
  const colors = useColors();
  const ink = {
    default: "default",
    good: "success",
    over: "destructive",
  } as const;

  return (
    <View
      accessible
      style={[
        styles.stat,
        surface === "card" && [
          styles.card,
          { backgroundColor: colors.nativeGroup },
        ],
        style,
      ]}
    >
      <Text size="small" tone="muted">
        {label}
      </Text>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        size="figure"
        tabular
        tone={ink[tone]}
        weight="semibold"
      >
        {value}
      </Text>
      {note ? (
        <Text size="footnote" tone="muted">
          {note}
        </Text>
      ) : null}
    </View>
  );
};
