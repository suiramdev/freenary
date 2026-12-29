import { Circle, G, Text as SvgText } from "react-native-svg";

import { useColors } from "@/shared/theme";

import { FONT_FAMILY } from "../text";
import { CHART_HEIGHT, ChartFrame } from "./chart-frame";
import type { Plot } from "./chart-frame";
import { summaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import { stopsOf } from "./line-geometry";
import {
  decadeTicks,
  DOT_RADIUS,
  frequencyScale,
  placeDots,
  TEXT_GAP,
} from "./scatter-geometry";
import type { ScatterDot } from "./scatter-geometry";

export type { ScatterDot } from "./scatter-geometry";

const DIMMED = 0.35;
const FONT_SIZE = 12;
const BASELINE = 4;
const MOST_ROWS = 6;

export const ScatterChart = ({
  accessibilityLabel,
  dots,
  formatTick,
  formatValue,
  formatX,
}: {
  accessibilityLabel: string;
  dots: readonly ScatterDot[];
  formatTick: FormatValue;
  formatValue: FormatValue;
  formatX: (x: number) => string;
}) => {
  const colors = useColors();
  const xs = stopsOf([{ points: dots }]);
  const dearestFirst = dots.toSorted((left, right) => right.y - left.y);
  const scaleOf = ({ left, right }: Plot) => frequencyScale(xs, left, right);

  return (
    <ChartFrame
      accessibilityLabel={summaryOf(
        accessibilityLabel,
        dearestFirst.map(({ label, y }) => ({ label, value: y })),
        formatValue
      )}
      formatTick={(power) => formatTick(10 ** power)}
      height={CHART_HEIGHT}
      labelsOf={(plot) =>
        [...new Set([xs[0], xs.at(-1)])].flatMap((x) =>
          x === undefined
            ? []
            : [{ center: scaleOf(plot)(x), label: formatX(x) }]
        )
      }
      stopsOf={(plot) => xs.map(scaleOf(plot))}
      ticks={decadeTicks(dots.map(({ y }) => y))}
      tooltipOf={(index) => {
        const x = xs[index] ?? 0;

        return {
          rows: dearestFirst
            .filter((dot) => dot.x === x)
            .slice(0, MOST_ROWS)
            .map(({ color, label, y }) => ({
              color,
              label,
              value: formatValue(y),
            })),
          title: formatX(x),
        };
      }}
    >
      {(plot, held) =>
        placeDots(dearestFirst, {
          left: plot.left,
          right: plot.right,
          toX: scaleOf(plot),
          toY: plot.toY,
        }).map(({ color, cx, cy, id, text, x }) => (
          <G key={id} opacity={held === null || xs[held] === x ? 1 : DIMMED}>
            <Circle cx={cx} cy={cy} fill={color} r={DOT_RADIUS} />
            {text ? (
              <SvgText
                fill={colors.mutedForeground}
                fontFamily={FONT_FAMILY.regular}
                fontSize={FONT_SIZE}
                textAnchor={text.isBefore ? "end" : "start"}
                x={text.isBefore ? cx - TEXT_GAP : cx + TEXT_GAP}
                y={cy + BASELINE}
              >
                {text.label}
              </SvgText>
            ) : null}
          </G>
        ))
      }
    </ChartFrame>
  );
};
