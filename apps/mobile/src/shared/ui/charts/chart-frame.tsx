import { useState } from "react";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Svg, { Line } from "react-native-svg";

import { useColors } from "@/shared/theme";

import { placeLabels } from "./axis-labels";
import type { AxisLabel } from "./axis-labels";
import { ChartText } from "./chart-text";
import { ChartTooltip } from "./chart-tooltip";
import type { TooltipContent } from "./chart-tooltip";
import { nearestIndex } from "./line-geometry";
import { gutterFor, linearScale } from "./scale";
import type { Scale } from "./scale";
import { useHold } from "./use-hold";

export interface Plot {
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly toY: Scale;
  readonly top: number;
}

const EDGE = 4;
const PLOT_TOP = 12;
const AXIS_HEIGHT = 26;
const LABEL_HEIGHT = 16;
const TICK_GAP = 8;

export const CHART_HEIGHT = 176;

const styles = StyleSheet.create({
  label: { position: "absolute" },
});

export const ChartFrame = ({
  accessibilityLabel,
  children,
  formatTick,
  height,
  labelsOf,
  stopsOf,
  ticks,
  tooltipOf,
}: {
  accessibilityLabel: string;
  children: (plot: Plot, held: number | null) => ReactNode;
  formatTick: (value: number) => string;
  height: number;
  labelsOf: (plot: Plot) => readonly AxisLabel[];
  stopsOf: (plot: Plot) => readonly number[];
  ticks: readonly number[];
  tooltipOf: (index: number) => TooltipContent;
}) => {
  const colors = useColors();
  const [width, setWidth] = useState(0);
  const tickLabels = ticks.map(formatTick);
  const gutter = gutterFor(tickLabels);
  const bottom = height - AXIS_HEIGHT;

  const plot: Plot = {
    bottom,
    left: gutter + EDGE,
    right: Math.max(width - EDGE, gutter + EDGE),
    toY: linearScale(
      { max: ticks.at(-1) ?? 1, min: ticks[0] ?? 0 },
      bottom,
      PLOT_TOP
    ),
    top: PLOT_TOP,
  };

  const stops = stopsOf(plot);
  const { gesture, held } = useHold(({ x }) => nearestIndex(stops, x));
  const heldX = held === null ? undefined : stops[held];

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="image"
        accessible
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 ? (
          <>
            <Svg height={height} width={width}>
              {ticks.map((tick) => (
                <Line
                  key={tick}
                  stroke={colors.nativeSeparator}
                  strokeWidth={StyleSheet.hairlineWidth}
                  x1={gutter}
                  x2={width}
                  y1={plot.toY(tick)}
                  y2={plot.toY(tick)}
                />
              ))}
              {children(plot, held)}
            </Svg>
            {ticks.map((tick, index) => (
              <View
                key={tick}
                style={[
                  styles.label,
                  {
                    left: 0,
                    top: plot.toY(tick) - LABEL_HEIGHT / 2,
                    width: gutter - TICK_GAP,
                  },
                ]}
              >
                <ChartText align="right">{tickLabels[index] ?? ""}</ChartText>
              </View>
            ))}
            {placeLabels(labelsOf(plot), plot.left, width).map((label) => (
              <View
                key={label.left}
                style={[
                  styles.label,
                  {
                    left: label.left,
                    top: height - LABEL_HEIGHT,
                    width: label.width,
                  },
                ]}
              >
                <ChartText align={label.align}>{label.label}</ChartText>
              </View>
            ))}
            {held === null || heldX === undefined ? null : (
              <ChartTooltip {...tooltipOf(held)} width={width} x={heldX} />
            )}
          </>
        ) : null}
      </View>
    </GestureDetector>
  );
};
