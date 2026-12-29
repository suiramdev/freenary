import type { Scale } from "./scale";

export type BarLayout = "grouped" | "stacked";

export interface BarRect {
  readonly height: number;
  readonly seriesIndex: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

const MOST_GROUP_WIDTH = 28;
const GROUP_SHARE = 0.62;
const BAR_GAP = 2;
const STACK_GAP = 1.5;
const LEAST_HEIGHT = 1;

export const barExtent = (
  groups: readonly (readonly number[])[],
  layout: BarLayout
): number[] =>
  layout === "grouped"
    ? groups.flat()
    : groups.flatMap((values) => [
        values.reduce((sum, value) => sum + Math.max(value, 0), 0),
        values.reduce((sum, value) => sum + Math.min(value, 0), 0),
      ]);

export const groupCenters = (
  count: number,
  start: number,
  end: number
): number[] => {
  const slot = (end - start) / Math.max(count, 1);

  return Array.from(
    { length: count },
    (_, index) => start + slot * (index + 0.5)
  );
};

const groupedBars = (
  values: readonly number[],
  left: number,
  width: number,
  toY: Scale
): BarRect[] => {
  const barWidth =
    (width - BAR_GAP * (values.length - 1)) / Math.max(values.length, 1);

  return values.flatMap((value, seriesIndex) => {
    if (value === 0) {
      return [];
    }

    const zero = toY(0);
    const edge = toY(value);

    return [
      {
        height: Math.max(Math.abs(edge - zero), LEAST_HEIGHT),
        seriesIndex,
        width: barWidth,
        x: left + seriesIndex * (barWidth + BAR_GAP),
        y: Math.min(edge, zero),
      },
    ];
  });
};

const stackedBars = (
  values: readonly number[],
  left: number,
  width: number,
  toY: Scale
): BarRect[] => {
  let above = 0;
  let below = 0;

  return values.flatMap((value, seriesIndex) => {
    if (value === 0) {
      return [];
    }

    const from = value > 0 ? above : below;
    const to = from + value;

    if (value > 0) {
      above = to;
    } else {
      below = to;
    }

    const top = Math.min(toY(from), toY(to));
    const height = Math.abs(toY(to) - toY(from));

    return [
      {
        height: Math.max(height - STACK_GAP, LEAST_HEIGHT),
        seriesIndex,
        width,
        x: left,
        y: top,
      },
    ];
  });
};

export const barsOf = ({
  center,
  layout,
  slot,
  toY,
  values,
}: {
  center: number;
  layout: BarLayout;
  slot: number;
  toY: Scale;
  values: readonly number[];
}): BarRect[] => {
  const width = Math.min(MOST_GROUP_WIDTH, slot * GROUP_SHARE);
  const draw = layout === "grouped" ? groupedBars : stackedBars;

  return draw(values, center - width / 2, width, toY);
};
