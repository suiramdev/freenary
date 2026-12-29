import { describe, expect, test } from "bun:test";

import { domainOf, gutterFor, linearScale, niceTicks } from "./scale";

describe("niceTicks", () => {
  test("covers the values with at most three round intervals", () => {
    expect(niceTicks({ max: 1980, min: 0 })).toEqual([0, 1000, 2000]);
    expect(niceTicks({ max: 2690, min: 0 })).toEqual([0, 1000, 2000, 3000]);
  });

  test("starts below the lowest value when the axis does not start at zero", () => {
    expect(niceTicks({ max: 71.5, min: 66.9 })).toEqual([66, 68, 70, 72]);
  });

  test("includes negative values", () => {
    expect(niceTicks({ max: 900, min: -400 })).toEqual([-500, 0, 500, 1000]);
  });

  test("gives a flat series an axis from zero", () => {
    expect(niceTicks({ max: 500, min: 500 })).toEqual([0, 200, 400, 600]);
    expect(niceTicks({ max: 0, min: 0 })).toEqual([0, 1]);
  });
});

test("domainOf reaches zero only when asked", () => {
  expect(domainOf([4, 9], true)).toEqual({ max: 9, min: 0 });
  expect(domainOf([4, 9], false)).toEqual({ max: 9, min: 4 });
  expect(domainOf([], false)).toEqual({ max: 0, min: 0 });
});

test("linearScale maps the domain on the range, also upside down", () => {
  const toY = linearScale({ max: 10, min: 0 }, 150, 20);

  expect([0, 5, 10].map(toY)).toEqual([150, 85, 20]);
});

test("gutterFor makes room for the longest label", () => {
  expect(gutterFor(["€0"])).toBe(40);
  expect(gutterFor(["100,5 k €"])).toBe(80);
});
