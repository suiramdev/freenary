import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { ChartText } from "./chart-text";

export interface TooltipRow {
  readonly color?: string;
  readonly label: string;
  readonly value: string;
}

export interface TooltipContent {
  readonly rows: readonly TooltipRow[];
  readonly title?: string;
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    pointerEvents: "none",
    position: "absolute",
    shadowColor: "#000000",
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    top: 0,
    zIndex: 1,
  },
  dot: { borderRadius: 2, height: 8, width: 8 },
  label: { flexShrink: 1 },
  row: { alignItems: "center", flexDirection: "row", gap: 6 },
  value: { marginLeft: "auto", paddingLeft: 6 },
});

const POINTER_GAP = 10;

export const ChartTooltip = ({
  rows,
  title,
  width,
  x,
}: TooltipContent & { width: number; x: number }) => {
  const colors = useColors();
  const isLeft = x > width / 2;
  const room = (isLeft ? x : width - x) - POINTER_GAP;

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: colors.nativeAlert,
          borderColor: colors.nativeGlassEdge,
          maxWidth: room,
        },
        isLeft ? { right: width - x + POINTER_GAP } : { left: x + POINTER_GAP },
      ]}
    >
      {title ? (
        <ChartText tone="default" weight="semibold">
          {title}
        </ChartText>
      ) : null}
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          {row.color ? (
            <View style={[styles.dot, { backgroundColor: row.color }]} />
          ) : null}
          <ChartText style={styles.label}>{row.label}</ChartText>
          <ChartText style={styles.value} tone="default" weight="medium">
            {row.value}
          </ChartText>
        </View>
      ))}
    </View>
  );
};
