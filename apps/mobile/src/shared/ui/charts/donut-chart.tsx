import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Svg, { Circle } from "react-native-svg";

import { Text } from "../text";
import { summaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import { ChartText } from "./chart-text";
import { donutArcs, donutIndexAt } from "./donut-geometry";
import { useHold } from "./use-hold";

export interface ChartSegment {
  readonly color: string;
  readonly id: string;
  readonly label: string;
  readonly value: number;
}

const SIZE = 164;
const CENTER = SIZE / 2;
const RADIUS = 62;
const THICKNESS = 22;
const HELD_THICKNESS = 27;
const GAP = 3;
const OUTER_RADIUS = RADIUS + THICKNESS / 2;
const HOLE = (RADIUS - THICKNESS / 2) * 2 - 14;
const DIMMED = 0.45;
const QUARTER_TURN = -90;

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    height: SIZE,
    justifyContent: "center",
    position: "absolute",
    width: HOLE,
  },
  chart: { alignItems: "center", height: SIZE },
});

export const DonutChart = ({
  accessibilityLabel,
  centerLabel,
  centerValue,
  formatValue,
  segments,
}: {
  accessibilityLabel: string;
  centerLabel: string;
  centerValue: string;
  formatValue: FormatValue;
  segments: readonly ChartSegment[];
}) => {
  const [width, setWidth] = useState(0);
  const values = segments.map(({ value }) => value);
  const { gesture, held } = useHold(({ x, y }) =>
    donutIndexAt(values, { x: x - width / 2, y: y - CENTER }, OUTER_RADIUS)
  );

  const shown = held === null ? undefined : segments[held];

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessibilityLabel={summaryOf(
          `${accessibilityLabel}. ${centerValue} ${centerLabel}`,
          segments,
          formatValue
        )}
        accessibilityRole="image"
        accessible
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        style={styles.chart}
      >
        <Svg height={SIZE} width={SIZE}>
          {donutArcs(values, RADIUS, GAP).map(({ index, length, offset }) => (
            <Circle
              cx={CENTER}
              cy={CENTER}
              fill="none"
              key={segments[index]?.id}
              opacity={held === null || held === index ? 1 : DIMMED}
              origin={`${CENTER}, ${CENTER}`}
              r={RADIUS}
              rotation={QUARTER_TURN}
              stroke={segments[index]?.color}
              strokeDasharray={[length, Math.PI * 2 * RADIUS - length]}
              strokeDashoffset={-offset}
              strokeWidth={held === index ? HELD_THICKNESS : THICKNESS}
            />
          ))}
        </Svg>
        <View style={styles.center}>
          <Text
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1}
            numberOfLines={1}
            size="headline"
            tabular
            weight="semibold"
          >
            {shown ? formatValue(shown.value) : centerValue}
          </Text>
          <ChartText align="center">
            {shown ? shown.label : centerLabel}
          </ChartText>
        </View>
      </View>
    </GestureDetector>
  );
};
