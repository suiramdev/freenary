import { expect, test } from "bun:test";

import { placeLabels } from "./axis-labels";

test("placeLabels keeps the ends inside the plot", () => {
  const placed = placeLabels(
    [
      { center: 44, label: "1 Dec" },
      { center: 150, label: "Today" },
      { center: 322, label: "31 Dec" },
    ],
    44,
    322
  );

  expect(placed.map(({ align }) => align)).toEqual(["left", "center", "right"]);
  expect(placed[0]?.left).toBe(44);
});

test("placeLabels drops evenly spaced labels that would overlap, last one kept", () => {
  const placed = placeLabels(
    Array.from({ length: 6 }, (_, index) => ({
      center: 30 + index * 20,
      label: `jan${index}`,
    })),
    0,
    200
  );

  expect(placed.map(({ label }) => label)).toEqual(["jan1", "jan3", "jan5"]);
});
