import { Circle, Line, Path } from "react-native-svg";

import { useColors } from "@/shared/theme";

import { CHART_HEIGHT, ChartFrame } from "./chart-frame";
import type { Plot } from "./chart-frame";
import { summaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import {
  areaPath,
  bandPath,
  linePath,
  splitAt,
  stopsOf,
  valueAt,
} from "./line-geometry";
import type { BandPoint, LinePoint } from "./line-geometry";
import { domainOf, linearScale, niceTicks } from "./scale";
import type { Scale } from "./scale";

export interface LineSeries {
  readonly color: string;
  readonly hasDot?: boolean;
  readonly id: string;
  readonly isArea?: boolean;
  readonly label: string;
  readonly points: readonly LinePoint[];
  readonly projectedFrom?: number;
  readonly variant?: "comparison" | "main" | "target";
}

export interface LineBand {
  readonly color: string;
  readonly points: readonly BandPoint[];
}

const VARIANTS = {
  comparison: { strokeOpacity: 0.6, strokeWidth: 1.8 },
  main: { strokeOpacity: 1, strokeWidth: 2.6 },
  target: { strokeDasharray: "3 4", strokeOpacity: 1, strokeWidth: 1.6 },
} as const;

const PROJECTION_DASH = "2 5";
const AREA_OPACITY = 0.1;
const BAND_OPACITY = 0.14;
const DOT_RADIUS = 4.5;
const DOT_RING = 2;

const Series = ({
  plot,
  series,
  toX,
}: {
  plot: Plot;
  series: LineSeries;
  toX: Scale;
}) => {
  const colors = useColors();
  const { future, past } = splitAt(series.points, series.projectedFrom);
  const stroke = {
    fill: "none",
    stroke: series.color,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    ...VARIANTS[series.variant ?? "main"],
  } as const;

  const dot = series.hasDot ? past.at(-1) : undefined;

  return (
    <>
      {series.isArea ? (
        <Path
          d={areaPath(past, toX, plot.toY, plot.bottom)}
          fill={series.color}
          fillOpacity={AREA_OPACITY}
        />
      ) : null}
      <Path d={linePath(past, toX, plot.toY)} {...stroke} />
      {future.length > 1 ? (
        <Path
          d={linePath(future, toX, plot.toY)}
          {...stroke}
          strokeDasharray={PROJECTION_DASH}
        />
      ) : null}
      {dot ? (
        <Circle
          cx={toX(dot.x)}
          cy={plot.toY(dot.y)}
          fill={series.color}
          r={DOT_RADIUS}
          stroke={colors.nativeGroup}
          strokeWidth={DOT_RING}
        />
      ) : null}
    </>
  );
};

const HeldPoint = ({
  plot,
  series,
  toX,
  x,
}: {
  plot: Plot;
  series: readonly LineSeries[];
  toX: Scale;
  x: number;
}) => {
  const colors = useColors();

  return (
    <>
      <Line
        stroke={colors.mutedForeground}
        strokeWidth={1}
        x1={toX(x)}
        x2={toX(x)}
        y1={plot.top}
        y2={plot.bottom}
      />
      {series.map(({ color, id, points }) => {
        const value = valueAt(points, x);

        return value === null ? null : (
          <Circle
            cx={toX(x)}
            cy={plot.toY(value)}
            fill={color}
            key={id}
            r={DOT_RADIUS}
            stroke={colors.nativeGroup}
            strokeWidth={DOT_RING}
          />
        );
      })}
    </>
  );
};

export const LineChart = ({
  accessibilityLabel,
  band,
  formatTick,
  formatValue,
  formatX,
  height = CHART_HEIGHT,
  isZeroBased = true,
  series,
  xLabels,
}: {
  accessibilityLabel: string;
  band?: LineBand;
  formatTick?: FormatValue;
  formatValue: FormatValue;
  formatX?: (x: number) => string;
  height?: number;
  isZeroBased?: boolean;
  series: readonly LineSeries[];
  xLabels: readonly { readonly label: string; readonly x: number }[];
}) => {
  const xs = stopsOf(series);
  const values = [
    ...series.flatMap(({ points }) => points.map(({ y }) => y)),
    ...(band?.points.flatMap(({ lower, upper }) => [lower, upper]) ?? []),
  ];

  const scaleOf = ({ left, right }: Plot) =>
    linearScale({ max: xs.at(-1) ?? 1, min: xs[0] ?? 0 }, left, right);

  const titleOf = (x: number) =>
    formatX?.(x) ?? xLabels.find((entry) => entry.x === x)?.label;

  return (
    <ChartFrame
      accessibilityLabel={summaryOf(
        accessibilityLabel,
        series.flatMap(({ label, points }) => {
          const last = points.at(-1);

          return last ? [{ label, value: last.y }] : [];
        }),
        formatValue
      )}
      formatTick={formatTick ?? formatValue}
      height={height}
      labelsOf={(plot) =>
        xLabels.map(({ label, x }) => ({ center: scaleOf(plot)(x), label }))
      }
      stopsOf={(plot) => xs.map(scaleOf(plot))}
      ticks={niceTicks(domainOf(values, isZeroBased))}
      tooltipOf={(index) => {
        const x = xs[index] ?? 0;

        return {
          rows: series.flatMap(({ color, label, points }) => {
            const value = valueAt(points, x);

            return value === null
              ? []
              : [{ color, label, value: formatValue(value) }];
          }),
          title: titleOf(x),
        };
      }}
    >
      {(plot, held) => {
        const toX = scaleOf(plot);
        const heldX = held === null ? undefined : xs[held];

        return (
          <>
            {band ? (
              <Path
                d={bandPath(band.points, toX, plot.toY)}
                fill={band.color}
                fillOpacity={BAND_OPACITY}
              />
            ) : null}
            {series.map((entry) => (
              <Series key={entry.id} plot={plot} series={entry} toX={toX} />
            ))}
            {heldX === undefined ? null : (
              <HeldPoint plot={plot} series={series} toX={toX} x={heldX} />
            )}
          </>
        );
      }}
    </ChartFrame>
  );
};
