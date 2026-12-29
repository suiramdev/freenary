import { expect, test } from "bun:test";

import {
  areaPath,
  bandPath,
  linePath,
  nearestIndex,
  splitAt,
  stopsOf,
  valueAt,
} from "./line-geometry";

const same = (value: number) => value;

const POINTS = [
  { x: 0, y: 10 },
  { x: 10, y: 20 },
  { x: 20, y: 0 },
];

test("linePath, areaPath and bandPath draw the points in order", () => {
  expect(linePath(POINTS, same, same)).toBe("M0.0 10.0L10.0 20.0L20.0 0.0");
  expect(areaPath(POINTS.slice(0, 2), same, same, 50)).toBe(
    "M0.0 10.0L10.0 20.0L10.0 50.0L0.0 50.0Z"
  );

  expect(
    bandPath(
      [
        { lower: 1, upper: 2, x: 0 },
        { lower: 3, upper: 4, x: 1 },
      ],
      same,
      same
    )
  ).toBe("M0.0 2.0L1.0 4.0L1.0 3.0L0.0 1.0Z");

  expect(areaPath([], same, same, 0)).toBe("");
});

test("valueAt reads a point, between two points, and nothing outside", () => {
  expect(valueAt(POINTS, 10)).toBe(20);
  expect(valueAt(POINTS, 5)).toBe(15);
  expect(valueAt(POINTS, 21)).toBeNull();
  expect(valueAt([...POINTS, { x: 20, y: 7 }], 20)).toBe(7);
});

test("splitAt joins the projection to the last known point", () => {
  expect(splitAt(POINTS, 10)).toEqual({
    future: [
      { x: 10, y: 20 },
      { x: 20, y: 0 },
    ],
    past: POINTS.slice(0, 2),
  });

  expect(splitAt(POINTS).future).toEqual([]);
});

test("stopsOf lists each x once and nearestIndex picks the closest", () => {
  const stops = stopsOf([{ points: POINTS }, { points: [{ x: 5, y: 1 }] }]);

  expect(stops).toEqual([0, 5, 10, 20]);
  expect(nearestIndex(stops, 14)).toBe(2);
  expect(nearestIndex([], 14)).toBeNull();
});
