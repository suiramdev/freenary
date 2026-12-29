import { Pressable, StyleSheet, View } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Text } from "./text";

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.group,
    flexDirection: "row",
    gap: 14,
    padding: 16,
  },
  radio: { borderRadius: 11, height: 22, width: 22 },
  text: { flex: 1, gap: 3 },
});

export const ChoiceCard = ({
  isSelected,
  onPress,
  text,
  title,
}: {
  isSelected: boolean;
  onPress: () => void;
  text: string;
  title: string;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.nativeGroup },
        isSelected
          ? { borderColor: colors.nativeTint, borderWidth: 2 }
          : { borderColor: colors.border, borderWidth: 1, margin: 0.5 },
      ]}
    >
      <View
        style={[
          styles.radio,
          isSelected
            ? {
                backgroundColor: "#ffffff",
                borderColor: colors.nativeTint,
                borderWidth: 7,
              }
            : { borderColor: colors.mutedForeground, borderWidth: 1.5 },
        ]}
      />
      <View style={styles.text}>
        <Text size="headline" weight="semibold">
          {title}
        </Text>
        <Text size="callout" tone="muted">
          {text}
        </Text>
      </View>
    </Pressable>
  );
};
