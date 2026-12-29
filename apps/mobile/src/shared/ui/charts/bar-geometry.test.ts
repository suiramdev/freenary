import { expect, test } from "bun:test";

import { barExtent, barsOf, groupCenters } from "./bar-geometry";
import { linearScale } from "./scale";

const toY = linearScale({ max: 100, min: -100 }, 200, 0);

test("barExtent adds stacked values on each side of zero", () => {
  expect(barExtent([[10, 20, -5]], "stacked")).toEqual([30, -5]);
  expect(barExtent([[10, 20], [5]], "grouped")).toEqual([10, 20, 5]);
});

test("groupCenters spreads the groups evenly", () => {
  expect(groupCenters(2, 40, 140)).toEqual([65, 115]);
});

test("grouped bars stand side by side from zero", () => {
  expect(
    barsOf({ center: 50, layout: "grouped", slot: 100, toY, values: [50, -20] })
  ).toEqual([
    { height: 50, seriesIndex: 0, width: 13, x: 36, y: 50 },
    { height: 20, seriesIndex: 1, width: 13, x: 51, y: 100 },
  ]);
});

test("stacked bars pile up, negative ones below zero, empty ones left out", () => {
  const bars = barsOf({
    center: 50,
    layout: "stacked",
    slot: 100,
    toY,
    values: [40, 0, 20, -10],
  });

  expect(bars.map(({ seriesIndex, y }) => [seriesIndex, y])).toEqual([
    [0, 60],
    [2, 40],
    [3, 100],
  ]);
});
