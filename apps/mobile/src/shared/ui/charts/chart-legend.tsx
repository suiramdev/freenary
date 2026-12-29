import { StyleSheet, View } from "react-native";

import { Text } from "../text";

export interface LegendEntry {
  readonly color: string;
  readonly id: string;
  readonly label: string;
  readonly value?: string;
}

const styles = StyleSheet.create({
  dot: { borderRadius: 2.5, height: 9, width: 9 },
  entry: { alignItems: "center", flexDirection: "row", gap: 6 },
  label: { flexShrink: 1 },
  legend: {
    columnGap: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    rowGap: 4,
  },
});

export const ChartLegend = ({
  entries,
}: {
  entries: readonly LegendEntry[];
}) => (
  <View style={styles.legend}>
    {entries.map(({ color, id, label, value }) => (
      <View accessible key={id} style={styles.entry}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text size="footnote" style={styles.label} tabular tone="muted">
          {value ? `${label} ${value}` : label}
        </Text>
      </View>
    ))}
  </View>
);
