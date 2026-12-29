import { Pressable, StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";
import { Icon, Text } from "@/shared/ui";

import type { SearchEntry } from "../model/search-entry";

const styles = StyleSheet.create({
  names: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

export const SearchRow = ({
  entry: { detail, icon, label, onOpen, value },
}: {
  entry: SearchEntry;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={[label, detail, value].filter(Boolean).join(", ")}
      accessibilityRole="button"
      onPress={onOpen}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon ? (
        <Icon color={colors.mutedForeground} name={icon} size={21} />
      ) : null}
      <View style={styles.names}>
        <Text tone={icon ? "default" : "tint"}>{label}</Text>
        {detail ? (
          <Text size="footnote" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text tabular tone="muted">
          {value}
        </Text>
      ) : null}
    </Pressable>
  );
};
