import { expect, test } from "bun:test";

import { widgetRows } from "./widget-rows";

const rowsOf = (...types: string[]) =>
  widgetRows(types.map((type) => ({ type }))).map((row) =>
    row.map(({ type }) => type)
  );

test("only two stats in a row share a line", () => {
  expect(rowsOf("stat", "stat", "stat", "budgets", "accounts")).toEqual([
    ["stat", "stat"],
    ["stat"],
    ["budgets"],
    ["accounts"],
  ]);
});

test("a stat after another widget starts its own line", () => {
  expect(rowsOf("budgets", "stat", "net_worth", "stat")).toEqual([
    ["budgets"],
    ["stat"],
    ["net_worth"],
    ["stat"],
  ]);
});
