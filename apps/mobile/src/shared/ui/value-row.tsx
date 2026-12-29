import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { Text } from "./text";
import type { TextTone } from "./text";

const styles = StyleSheet.create({
  label: { flexShrink: 0, maxWidth: "60%" },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  value: { flex: 1, textAlign: "right" },
  wide: { flex: 1 },
});

const ACCESSORY_SIZE = 18;

export const ValueRow = ({
  accessory,
  accessoryTone = "muted",
  label,
  tone = "default",
  value,
}: {
  accessory?: IconName;
  accessoryTone?: "muted" | "tint";
  label: string;
  tone?: TextTone;
  value?: string;
}) => {
  const colors = useColors();

  return (
    <View style={styles.row}>
      <Text style={value ? styles.label : styles.wide} tone={tone}>
        {label}
      </Text>
      {value ? (
        <Text style={styles.value} tabular tone="muted">
          {value}
        </Text>
      ) : null}
      {accessory ? (
        <Icon
          color={
            accessoryTone === "tint"
              ? colors.nativeTint
              : colors.mutedForeground
          }
          name={accessory}
          size={ACCESSORY_SIZE}
        />
      ) : null}
    </View>
  );
};
