import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

const styles = StyleSheet.create({
  fill: { borderRadius: 9, height: "100%" },
  overFill: { borderBottomRightRadius: 0, borderTopRightRadius: 0 },
  track: { borderRadius: 9, height: 6, overflow: "hidden" },
});

const FULL = 100;

export const ProgressBar = ({
  color,
  isOver = false,
  percent,
}: {
  color?: string;
  isOver?: boolean;
  percent: number;
}) => {
  const colors = useColors();
  const width = Math.min(FULL, Math.max(0, percent));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.track,
        { backgroundColor: isOver ? colors.destructive : colors.nativeFill },
      ]}
    >
      <View
        style={[
          styles.fill,
          isOver && styles.overFill,
          { backgroundColor: color ?? colors.brandPink, width: `${width}%` },
        ]}
      />
    </View>
  );
};
