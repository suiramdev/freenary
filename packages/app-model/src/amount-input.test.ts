import { describe, expect, it } from "bun:test";

import { minorAmountOf } from "./amount-input";

describe("minorAmountOf", () => {
  it("reads a dot or a comma before the decimals, and spaces", () => {
    expect(minorAmountOf("1 250.50", "EUR")).toBe(125_050);
    expect(minorAmountOf("1250,5", "EUR")).toBe(125_050);
  });

  it("refuses what is not a number", () => {
    expect(minorAmountOf("", "EUR")).toBeNaN();
    expect(minorAmountOf("abc", "EUR")).toBeNaN();
  });
});
