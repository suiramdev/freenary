import { expect, test } from "bun:test";

import { sankeyHeight, sankeyLayout, sankeyNodeAt } from "./sankey-layout";

const node = (id: string, value: number) => ({
  color: "#000000",
  id,
  label: id,
  value,
});

const FLOW = {
  columns: [
    [node("salary", 100)],
    [node("rent", 60), node("food", 39), node("fee", 1)],
  ],
  links: [
    { source: "salary", target: "food", value: 39 },
    { source: "salary", target: "rent", value: 60 },
    { source: "salary", target: "fee", value: 1 },
    { source: "salary", target: "unknown", value: 5 },
  ],
};

const SIZE = { height: 210, width: 200 };

test("sankeyLayout keeps every column inside the height with room for labels", () => {
  const { nodes } = sankeyLayout(FLOW, SIZE);
  const centers = nodes.flatMap(({ column, height, y }) =>
    column === 1 ? [y + height / 2] : []
  );

  expect(Math.max(...nodes.map(({ height, y }) => y + height))).toBeLessThan(
    210.1
  );

  expect(Math.min(...nodes.map(({ y }) => y))).toBeGreaterThanOrEqual(0);
  expect((centers[2] ?? 0) - (centers[1] ?? 0)).toBeGreaterThanOrEqual(32);
});

test("sankeyLayout uses one scale and drops links to unknown nodes", () => {
  const { links, nodes } = sankeyLayout(FLOW, SIZE);
  const heights = new Map(nodes.map(({ height, id }) => [id, height]));

  expect(links.map(({ target }) => target)).toEqual(["rent", "food", "fee"]);
  expect((heights.get("rent") ?? 0) / (heights.get("salary") ?? 1)).toBeCloseTo(
    0.6
  );
});

test("sankeyHeight grows with the longest column", () => {
  expect(sankeyHeight(FLOW)).toBe(210);
  expect(
    sankeyHeight({
      columns: [Array.from({ length: 10 }, (_, index) => node(`${index}`, 1))],
    })
  ).toBe(450);
});

test("sankeyNodeAt picks the closest node of the closest column", () => {
  const layout = sankeyLayout(FLOW, SIZE);

  expect(sankeyNodeAt(layout, { x: 5, y: 0 })).toBe(0);
  expect(sankeyNodeAt(layout, { x: 190, y: 209 })).toBe(3);
});
