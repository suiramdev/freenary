import { describe, expect, test } from "bun:test";

import { decadeTicks, placeDots } from "./scatter-geometry";
import type { ScatterDot } from "./scatter-geometry";

const dot = (id: string, x: number, y: number): ScatterDot => ({
  color: "#000000",
  id,
  label: id,
  x,
  y,
});

const PLOT = {
  left: 0,
  right: 200,
  toX: (value: number) => value,
  toY: (value: number) => 100 - value * 20,
};

describe("decadeTicks", () => {
  test("covers the amounts with powers of ten", () => {
    expect(decadeTicks([500, 78_000])).toEqual([2, 3, 4, 5]);
  });

  test("skips powers when the amounts are far apart", () => {
    expect(decadeTicks([100, 5_000_000])).toEqual([2, 4, 6, 8]);
  });

  test("keeps two ticks when every amount is the same power", () => {
    expect(decadeTicks([1000])).toEqual([3, 4]);
  });
});

describe("placeDots", () => {
  test("writes the name before a dot that touches the right edge", () => {
    const [placed] = placeDots([dot("Utopie", 190, 1000)], PLOT);

    expect(placed?.text).toEqual({ isBefore: true, label: "Utopie" });
  });

  test("drops the name that has no free place", () => {
    const placed = placeDots(
      [dot("Rent", 20, 1000), dot("Insurance", 20, 1010)],
      PLOT
    );

    expect(placed.map(({ text }) => text?.label)).toEqual(["Rent", undefined]);
  });
});
