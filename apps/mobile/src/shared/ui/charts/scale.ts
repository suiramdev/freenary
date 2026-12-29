export interface Domain {
  readonly max: number;
  readonly min: number;
}

export type Scale = (value: number) => number;

const MOST_INTERVALS = 3;
const STEP_FACTORS = [1, 2, 5, 10] as const;
const GUTTER_CHAR_WIDTH = 8;
const GUTTER_GAP = 8;
const LEAST_GUTTER = 40;
const EMPTY_TICKS = [0, 1];

const intervalsOf = ({ max, min }: Domain, step: number): number =>
  Math.ceil(max / step) - Math.floor(min / step);

export const niceTicks = (domain: Domain): number[] => {
  const span = domain.max - domain.min;

  if (!(span > 0)) {
    return domain.max === 0
      ? EMPTY_TICKS
      : niceTicks({
          max: Math.max(domain.max, 0),
          min: Math.min(domain.min, 0),
        });
  }

  const magnitude = 10 ** Math.floor(Math.log10(span / MOST_INTERVALS));
  const step =
    STEP_FACTORS.map((factor) => factor * magnitude).find(
      (candidate) => intervalsOf(domain, candidate) <= MOST_INTERVALS
    ) ?? span;

  const first = Math.floor(domain.min / step);
  const count = Math.max(1, intervalsOf(domain, step));

  return Array.from(
    { length: count + 1 },
    (_, index) => (first + index) * step
  );
};

export const domainOf = (
  values: readonly number[],
  isZeroBased: boolean
): Domain => {
  const bounded = isZeroBased || values.length === 0 ? [...values, 0] : values;

  return { max: Math.max(...bounded), min: Math.min(...bounded) };
};

export const linearScale =
  ({ max, min }: Domain, start: number, end: number): Scale =>
  (value) =>
    max === min ? start : start + ((value - min) / (max - min)) * (end - start);

export const gutterFor = (labels: readonly string[]): number =>
  Math.max(
    LEAST_GUTTER,
    Math.max(0, ...labels.map((label) => label.length)) * GUTTER_CHAR_WIDTH +
      GUTTER_GAP
  );
