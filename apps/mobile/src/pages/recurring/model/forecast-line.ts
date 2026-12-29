import type { ForecastPoint } from "@freenary/app-model/recurring";

export interface ForecastStep {
  x: number;
  y: number;
}

export const forecastSteps = (
  points: readonly ForecastPoint[]
): ForecastStep[] =>
  points.flatMap(({ balanceMinor, dueMinor }, x) =>
    x > 0 && dueMinor > 0
      ? [
          { x, y: balanceMinor + dueMinor },
          { x, y: balanceMinor },
        ]
      : [{ x, y: balanceMinor }]
  );

export const biggestPaymentDay = (
  points: readonly ForecastPoint[]
): number | null => {
  let biggest: number | null = null;

  for (const [index, { dueMinor }] of points.entries()) {
    if (dueMinor > (points[biggest ?? -1]?.dueMinor ?? 0)) {
      biggest = index;
    }
  }

  return biggest;
};
