import { describe, expect, it } from "bun:test";

import { SPENDING_CATEGORIES } from "@freenary/domain/taxonomy";

import {
  flowCategoryOf,
  FOLDED_SPENDING_ID,
  moneyFlowOf,
  monthFlowOf,
  NOT_SPENT_ID,
} from "./money-flow";

const LOOK = {
  chartColor: (color: string) => color,
  colorOf: (category: string) => category,
  labelOf: (category: string) => category,
  notSpentLabel: "Not spent",
  otherIncomeLabel: "Other income",
  otherSpendingLabel: "Other spending",
};

const flowOf = (count: number, moneyLeft: number, unfolded: string[] = []) => {
  const values = SPENDING_CATEGORIES.slice(0, count).map((category, index) => ({
    category,
    value: 100 - index,
  }));

  const spent = values.reduce((sum, { value }) => sum + value, 0);

  return moneyFlowOf(
    monthFlowOf({
      groups: [{ categories: values }],
      incomeNodes: [{ name: "Acme", value: spent + moneyLeft }],
      moneyLeft,
    }),
    LOOK,
    new Set(unfolded)
  );
};

describe("moneyFlowOf", () => {
  it("ends with what is not spent", () => {
    expect(flowOf(3, 50).columns[1]?.at(-1)).toMatchObject({
      id: NOT_SPENT_ID,
      value: 50,
    });
  });

  it("leaves it out when everything is spent", () => {
    expect(flowOf(3, 0).columns[1]).toHaveLength(3);
  });

  it("folds the smallest categories until they are asked for", () => {
    expect(flowOf(10, 0).columns[1]?.at(-1)?.id).toBe(FOLDED_SPENDING_ID);
    expect(flowOf(10, 0, [FOLDED_SPENDING_ID]).columns[1]).toHaveLength(10);
  });

  it("links the whole income to what it paid for", () => {
    const { links } = flowOf(10, 50);

    expect(links.reduce((sum, { value }) => sum + value, 0)).toBe(1005);
  });
});

it("reads the category a node stands for", () => {
  expect(flowCategoryOf("category:groceries")).toBe("groceries");
  expect(flowCategoryOf(NOT_SPENT_ID)).toBeNull();
});
