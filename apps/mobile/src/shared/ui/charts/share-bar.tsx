import { StyleSheet, View } from "react-native";

import { summaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import type { ChartSegment } from "./donut-chart";

const styles = StyleSheet.create({
  bar: {
    borderRadius: 6,
    flexDirection: "row",
    gap: 2,
    height: 12,
    overflow: "hidden",
  },
});

export const ShareBar = ({
  accessibilityLabel,
  formatValue,
  segments,
}: {
  accessibilityLabel: string;
  formatValue: FormatValue;
  segments: readonly ChartSegment[];
}) => (
  <View
    accessibilityLabel={summaryOf(accessibilityLabel, segments, formatValue)}
    accessibilityRole="image"
    accessible
    style={styles.bar}
  >
    {segments.map(({ color, id, value }) =>
      value > 0 ? (
        <View key={id} style={{ backgroundColor: color, flex: value }} />
      ) : null
    )}
  </View>
);
