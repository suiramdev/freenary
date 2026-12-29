import { describe, expect, test } from "bun:test";

import { moneyFlowOf } from "./money-flow";
import type { MoneyFlowLook } from "./money-flow";

const LOOK: MoneyFlowLook = {
  categoryColor: (category) => `color-${category}`,
  categoryLabel: (category) => `label-${category}`,
  colors: { income: "green", neutral: "grey", saved: "blue" },
  labels: {
    fromBalance: "From balance",
    left: "Left",
    other: "Other",
    otherIncome: "Other income",
    saved: "Saved",
  },
};

describe("moneyFlowOf", () => {
  test("shows the four largest categories and groups the rest", () => {
    const { columns } = moneyFlowOf(
      {
        groups: [
          {
            categories: [
              { category: "groceries", value: 500 },
              { category: "restaurants", value: 400 },
              { category: "transport-travel", value: 300 },
              { category: "shopping", value: 200 },
              { category: "health", value: 100 },
            ],
            group: "spending",
            value: 1500,
          },
        ],
        incomeNodes: [{ name: null, value: 2000 }],
        moneyLeft: 500,
        totalIncome: 2000,
      },
      LOOK
    );

    expect(columns[0]?.map(({ label }) => label)).toEqual(["Other income"]);
    expect(columns[1]?.map(({ id, value }) => [id, value])).toEqual([
      ["category:groceries", 500],
      ["category:restaurants", 400],
      ["category:transport-travel", 300],
      ["category:shopping", 200],
      ["other", 100],
      ["left", 500],
    ]);
  });

  test("takes what income does not cover from the balance", () => {
    const { columns, links } = moneyFlowOf(
      {
        groups: [
          {
            categories: [{ category: "groceries", value: 500 }],
            group: "spending",
            value: 500,
          },
        ],
        incomeNodes: [{ name: "Salary", value: 300 }],
        moneyLeft: 0,
        totalIncome: 300,
      },
      LOOK
    );

    expect(columns[0]?.map(({ id, value }) => [id, value])).toEqual([
      ["income:0", 300],
      ["balance", 200],
    ]);

    expect(links).toHaveLength(2);
  });
});
