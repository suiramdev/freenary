import { describe, expect, it } from "bun:test";

import {
  draftLinesOf,
  lineKindOf,
  lineProblemOf,
  totalMinorOf,
} from "./budget-lines";

const line = (amountInput: string, categoryKey = "groceries") => ({
  amountInput,
  categoryKey,
  id: categoryKey,
  label: "",
});

describe("lineProblemOf", () => {
  it("accepts zero and a decimal comma", () => {
    expect(lineProblemOf(line("0"), "EUR")).toBeNull();
    expect(lineProblemOf(line("12,50"), "EUR")).toBeNull();
  });

  it("refuses an empty, negative or unreadable amount", () => {
    expect(lineProblemOf(line(""), "EUR")).toBe("invalid");
    expect(lineProblemOf(line("-3"), "EUR")).toBe("invalid");
    expect(lineProblemOf(line("abc"), "EUR")).toBe("invalid");
  });

  it("refuses an amount the server cannot store", () => {
    expect(lineProblemOf(line("99999999999999"), "EUR")).toBe("too-large");
  });
});

describe("lineKindOf", () => {
  it("reads the group of a built-in category", () => {
    expect(lineKindOf("salary", [])).toBe("REVENUE");
    expect(lineKindOf("groceries", [])).toBe("OUTGOING");
  });

  it("reads the group a custom category sits under", () => {
    const vest = {
      color: "blue",
      icon: "HouseIcon",
      isAssignable: true,
      isCustom: true,
      isGroup: false,
      key: "custom:1",
      parentKey: "investments",
      usageCount: 0,
    } as const;

    expect(lineKindOf("custom:1", [vest])).toBe("INVESTMENT");
    expect(lineKindOf("custom:2", [vest])).toBe("OUTGOING");
  });
});

it("adds up the lines that can be read", () => {
  expect(totalMinorOf([line("10"), line("2,5"), line("")], "EUR")).toBe(1250);
});

it("turns the saved profile into editable lines", () => {
  expect(
    draftLinesOf(
      {
        currency: "EUR",
        lines: [
          { amount: 500, categoryKey: "groceries", id: "a", label: null },
        ],
      },
      (minor) => String(minor / 100)
    )
  ).toEqual([
    { amountInput: "5", categoryKey: "groceries", id: "a", label: "" },
  ]);
});
