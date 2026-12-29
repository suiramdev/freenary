import { describe, expect, it } from "bun:test";

import { accountChoicesOf } from "./account-choices";

describe("accountChoicesOf", () => {
  it("names the bank of the accounts that share a name", () => {
    expect(
      accountChoicesOf([
        { id: "a", institutionName: "Banque Lumière", name: "Livret A" },
        { id: "b", institutionName: "Banque du Rivage", name: "Livret A" },
        { id: "c", institutionName: "Banque du Rivage", name: "PEA" },
        { id: "d", institutionName: "Banque du Rivage", name: null },
      ]).map(({ name }) => name)
    ).toEqual([
      "Livret A · Banque Lumière",
      "Livret A · Banque du Rivage",
      "PEA",
      "Banque du Rivage",
    ]);
  });
});
