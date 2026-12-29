import { describe, expect, test } from "bun:test";

import { Temporal } from "temporal-polyfill";

import {
  goalInputOf,
  goalProblems,
  NEW_GOAL,
  toggleAccount,
} from "./goal-draft";

const HOLIDAYS = {
  ...NEW_GOAL,
  accountIds: ["livret"],
  amount: "2000,50",
  name: " Holidays ",
};

describe("goalProblems", () => {
  test("names every field that is missing", () => {
    expect([...goalProblems(NEW_GOAL, "EUR")]).toEqual([
      "name",
      "amount",
      "accounts",
    ]);
  });

  test("refuses a target of zero", () => {
    expect([...goalProblems({ ...HOLIDAYS, amount: "0" }, "EUR")]).toEqual([
      "amount",
    ]);
  });

  test("needs no account when the goal follows a category", () => {
    expect(
      goalProblems({ ...HOLIDAYS, accountIds: [], follows: "category" }, "EUR")
        .size
    ).toBe(0);
  });
});

describe("goalInputOf", () => {
  test("sends the accounts or the category, never both", () => {
    expect(goalInputOf(HOLIDAYS, "EUR")).toEqual({
      accountIds: ["livret"],
      category: null,
      name: "Holidays",
      targetDate: null,
      targetMinor: 200_050,
    });

    expect(
      goalInputOf(
        {
          ...HOLIDAYS,
          follows: "category",
          targetDate: Temporal.PlainDate.from("2027-06-30"),
        },
        "EUR"
      )
    ).toEqual({
      accountIds: [],
      category: "savings",
      name: "Holidays",
      targetDate: "2027-06-30",
      targetMinor: 200_050,
    });
  });
});

describe("toggleAccount", () => {
  test("ticks and unticks an account", () => {
    expect(toggleAccount(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleAccount(["a", "b"], "a")).toEqual(["b"]);
  });
});
