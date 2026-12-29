import type { Scale } from "./scale";

export interface LinePoint {
  readonly x: number;
  readonly y: number;
}

export interface BandPoint {
  readonly lower: number;
  readonly upper: number;
  readonly x: number;
}

const round = (value: number): string => value.toFixed(1);

const place = ({ x, y }: LinePoint, toX: Scale, toY: Scale): string =>
  `${round(toX(x))} ${round(toY(y))}`;

export const linePath = (
  points: readonly LinePoint[],
  toX: Scale,
  toY: Scale
): string =>
  points
    .map(
      (point, index) => `${index === 0 ? "M" : "L"}${place(point, toX, toY)}`
    )
    .join("");

export const areaPath = (
  points: readonly LinePoint[],
  toX: Scale,
  toY: Scale,
  baseline: number
): string => {
  const [first] = points;
  const last = points.at(-1);

  return first && last
    ? `${linePath(points, toX, toY)}L${round(toX(last.x))} ${round(baseline)}L${round(toX(first.x))} ${round(baseline)}Z`
    : "";
};

export const bandPath = (
  points: readonly BandPoint[],
  toX: Scale,
  toY: Scale
): string => {
  const outline = [
    ...points.map(({ upper, x }) => ({ x, y: upper })),
    ...points.toReversed().map(({ lower, x }) => ({ x, y: lower })),
  ];

  return outline.length === 0 ? "" : `${linePath(outline, toX, toY)}Z`;
};

export const valueAt = (
  points: readonly LinePoint[],
  x: number
): number | null => {
  const exact = points.findLast((point) => point.x === x);

  if (exact) {
    return exact.y;
  }

  const after = points.findIndex((point) => point.x > x);
  const next = points[after];
  const previous = points[after - 1];

  return next && previous
    ? previous.y +
        ((x - previous.x) / (next.x - previous.x)) * (next.y - previous.y)
    : null;
};

export const splitAt = (
  points: readonly LinePoint[],
  x: number | null = null
): { future: LinePoint[]; past: LinePoint[] } => {
  if (x === null) {
    return { future: [], past: [...points] };
  }

  const y = valueAt(points, x);
  const seam = y === null ? [] : [{ x, y }];

  return {
    future: [...seam, ...points.filter((point) => point.x > x)],
    past: points.filter((point) => point.x <= x),
  };
};

export const stopsOf = (
  series: readonly { readonly points: readonly LinePoint[] }[]
): number[] =>
  [
    ...new Set(series.flatMap(({ points }) => points.map(({ x }) => x))),
  ].toSorted((a, b) => a - b);

export const nearestIndex = (
  positions: readonly number[],
  target: number
): number | null => {
  let nearest: number | null = null;
  let distance = Number.POSITIVE_INFINITY;

  for (const [index, position] of positions.entries()) {
    const gap = Math.abs(position - target);

    if (gap < distance) {
      nearest = index;
      distance = gap;
    }
  }

  return nearest;
};
