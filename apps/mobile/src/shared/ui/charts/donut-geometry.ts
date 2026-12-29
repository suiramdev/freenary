export interface DonutArc {
  readonly index: number;
  readonly length: number;
  readonly offset: number;
}

const FULL_TURN = Math.PI * 2;
const QUARTER_TURN = Math.PI / 2;
const TOUCH_MARGIN = 14;

const totalOf = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + Math.max(value, 0), 0);

export const donutArcs = (
  values: readonly number[],
  radius: number,
  gap: number
): DonutArc[] => {
  const total = totalOf(values);
  const circumference = FULL_TURN * radius;
  const drawn = values.filter((value) => value > 0).length;
  let offset = 0;

  return values.flatMap((value, index) => {
    if (value <= 0) {
      return [];
    }

    const span = (value / total) * circumference;
    const arc = {
      index,
      length: drawn === 1 ? span : Math.max(span - gap, 1),
      offset,
    };

    offset += span;

    return [arc];
  });
};

export const donutIndexAt = (
  values: readonly number[],
  { x, y }: { x: number; y: number },
  outerRadius: number
): number | null => {
  const total = totalOf(values);

  if (total === 0 || Math.hypot(x, y) > outerRadius + TOUCH_MARGIN) {
    return null;
  }

  const turn = (Math.atan2(y, x) + QUARTER_TURN + FULL_TURN) % FULL_TURN;
  let passed = 0;

  for (const [index, value] of values.entries()) {
    passed += (Math.max(value, 0) / total) * FULL_TURN;

    if (turn < passed) {
      return index;
    }
  }

  return null;
};
