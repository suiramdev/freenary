import { describe, expect, test } from "bun:test";

import type { ForecastPoint } from "@freenary/app-model/recurring";
import { Temporal } from "temporal-polyfill";

import { biggestPaymentDay, forecastSteps } from "./forecast-line";

const START = Temporal.PlainDate.from("2026-12-10");

const pointsOf = (start: number, dues: readonly number[]): ForecastPoint[] => {
  let balanceMinor = start;

  return dues.map((dueMinor, days) => {
    balanceMinor -= dueMinor;

    return {
      balanceMinor,
      date: START.add({ days }),
      dueMinor,
      labels: [],
    };
  });
};

describe("forecastSteps", () => {
  test("drops the balance on the day a payment falls due", () => {
    expect(forecastSteps(pointsOf(100, [0, 30, 0]))).toEqual([
      { x: 0, y: 100 },
      { x: 1, y: 100 },
      { x: 1, y: 70 },
      { x: 2, y: 70 },
    ]);
  });
});

describe("biggestPaymentDay", () => {
  test("finds the day with the largest payment", () => {
    expect(biggestPaymentDay(pointsOf(100, [0, 10, 50, 20]))).toBe(2);
  });

  test("finds none when nothing falls due", () => {
    expect(biggestPaymentDay(pointsOf(100, [0, 0]))).toBeNull();
  });
});
