import { expect, test } from "bun:test";

import { donutArcs, donutIndexAt } from "./donut-geometry";

test("donutArcs shares the circle and leaves a gap between arcs", () => {
  const [first, second] = donutArcs([1, 0, 3], 1, 0.1);

  expect(first?.length).toBeCloseTo(Math.PI / 2 - 0.1);
  expect(second?.index).toBe(2);
  expect(second?.offset).toBeCloseTo(Math.PI / 2);
});

test("donutArcs closes the circle for a single value", () => {
  expect(donutArcs([5], 1, 0.1)[0]?.length).toBeCloseTo(Math.PI * 2);
  expect(donutArcs([0], 1, 0.1)).toEqual([]);
});

test("donutIndexAt starts at the top and turns clockwise", () => {
  expect(donutIndexAt([1, 3], { x: 5, y: -5 }, 10)).toBe(0);
  expect(donutIndexAt([1, 3], { x: -5, y: -5 }, 10)).toBe(1);
  expect(donutIndexAt([1, 3], { x: 100, y: 0 }, 10)).toBeNull();
});
