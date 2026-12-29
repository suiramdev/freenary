import { Pressable, StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import { Text } from "./text";

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth * 2,
    flexDirection: "row",
    minHeight: 36,
  },
  remove: { justifyContent: "center", minHeight: 36, paddingEnd: 10 },
  value: { flexShrink: 1, paddingEnd: 6, paddingStart: 12, paddingVertical: 8 },
});

const TOUCH = { bottom: 4, top: 4 } as const;

export const FilterChip = ({
  field,
  onPress,
  onRemove,
  removeLabel,
  value,
}: {
  field?: string;
  onPress: () => void;
  onRemove: () => void;
  removeLabel: string;
  value: string;
}) => {
  const colors = useColors();

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: colors.nativeGroup, borderColor: colors.border },
      ]}
    >
      <Pressable
        accessibilityLabel={field ? `${field} ${value}` : value}
        accessibilityRole="button"
        hitSlop={TOUCH}
        onPress={onPress}
        style={styles.value}
      >
        <Text numberOfLines={1} size="small" weight="medium">
          {field ? (
            <Text size="small" tone="muted">
              {`${field} `}
            </Text>
          ) : null}
          {value}
        </Text>
      </Pressable>
      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        hitSlop={{ ...TOUCH, right: 8 }}
        onPress={onRemove}
        style={styles.remove}
      >
        <Icon color={colors.mutedForeground} name="x" size={15} />
      </Pressable>
    </View>
  );
};
