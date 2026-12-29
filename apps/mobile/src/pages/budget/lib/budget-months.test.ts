import { describe, expect, it } from "bun:test";

import { budgetMonthOfKey, isEarlier, monthNameOf } from "./budget-months";

describe("budgetMonthOfKey", () => {
  it("reads the month a link names", () => {
    expect(budgetMonthOfKey("2026-12")).toEqual({ month: 11, year: 2026 });
  });

  it("ignores anything else", () => {
    expect(budgetMonthOfKey("")).toBeNull();
    expect(budgetMonthOfKey("2026-13")).toBeNull();
    expect(budgetMonthOfKey("december")).toBeNull();
  });
});

it("orders months across years", () => {
  expect(isEarlier({ month: 11, year: 2025 }, { month: 0, year: 2026 })).toBe(
    true
  );

  expect(isEarlier({ month: 0, year: 2026 }, { month: 0, year: 2026 })).toBe(
    false
  );
});

it("names the month in the reader's language", () => {
  expect(monthNameOf({ month: 11, year: 2026 }, "fr")).toBe("décembre");
});
