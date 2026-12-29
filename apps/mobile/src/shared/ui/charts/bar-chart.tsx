import { Rect } from "react-native-svg";

import { barExtent, barsOf, groupCenters } from "./bar-geometry";
import type { BarLayout } from "./bar-geometry";
import { CHART_HEIGHT, ChartFrame } from "./chart-frame";
import type { Plot } from "./chart-frame";
import { groupSummaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import { domainOf, niceTicks } from "./scale";

export interface BarSeries {
  readonly color: string;
  readonly id: string;
  readonly label: string;
}

export interface BarGroup {
  readonly id: string;
  readonly label: string;
  readonly title?: string;
  readonly values: readonly number[];
}

const CORNER = 3;
const DIMMED = 0.35;

export const BarChart = ({
  accessibilityLabel,
  formatTick,
  formatValue,
  groups,
  height = CHART_HEIGHT,
  layout = "grouped",
  series,
  totalLabel,
}: {
  accessibilityLabel: string;
  formatTick?: FormatValue;
  formatValue: FormatValue;
  groups: readonly BarGroup[];
  height?: number;
  layout?: BarLayout;
  series: readonly BarSeries[];
  totalLabel?: string;
}) => {
  const centersOf = ({ left, right }: Plot) =>
    groupCenters(groups.length, left, right);

  const labelledValues = ({ values }: BarGroup) =>
    series.flatMap(({ label }, index) => {
      const value = values[index] ?? 0;

      return value === 0 && layout === "stacked" ? [] : [{ label, value }];
    });

  return (
    <ChartFrame
      accessibilityLabel={groupSummaryOf(
        accessibilityLabel,
        groups.map((group) => ({
          label: group.title ?? group.label,
          values: labelledValues(group),
        })),
        formatValue
      )}
      formatTick={formatTick ?? formatValue}
      height={height}
      labelsOf={(plot) => {
        const centers = centersOf(plot);

        return groups.map(({ label }, index) => ({
          center: centers[index] ?? 0,
          label,
        }));
      }}
      stopsOf={centersOf}
      ticks={niceTicks(
        domainOf(
          barExtent(
            groups.map(({ values }) => values),
            layout
          ),
          true
        )
      )}
      tooltipOf={(index) => {
        const group = groups[index];
        const values = group ? labelledValues(group) : [];
        const total = group?.values.reduce((sum, value) => sum + value, 0) ?? 0;

        return {
          rows: [
            ...values.map(({ label, value }) => ({
              color: series.find((entry) => entry.label === label)?.color,
              label,
              value: formatValue(value),
            })),
            ...(totalLabel
              ? [{ label: totalLabel, value: formatValue(total) }]
              : []),
          ],
          title: group?.title ?? group?.label,
        };
      }}
    >
      {(plot, held) => {
        const centers = centersOf(plot);
        const slot = (plot.right - plot.left) / Math.max(groups.length, 1);

        return groups.flatMap((group, index) =>
          barsOf({
            center: centers[index] ?? 0,
            layout,
            slot,
            toY: plot.toY,
            values: group.values,
          }).map(({ seriesIndex, ...rect }) => (
            <Rect
              {...rect}
              fill={series[seriesIndex]?.color}
              key={`${group.id}-${seriesIndex}`}
              opacity={held === null || held === index ? 1 : DIMMED}
              rx={Math.min(CORNER, rect.height / 2, rect.width / 2)}
            />
          ))
        );
      }}
    </ChartFrame>
  );
};
