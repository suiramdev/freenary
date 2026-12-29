import { describe, expect, it } from "bun:test";

import { exclusionChoicesOf } from "./exclusion-actions";

const COUNTED = {
  category: "groceries",
  exclusion: null,
  hasMerchant: true,
} as const;

describe("exclusionChoicesOf", () => {
  it("offers to exclude a counted transaction or its merchant", () => {
    expect(exclusionChoicesOf(COUNTED)).toEqual({
      merchant: { isExcluded: false, isOffered: true },
      transaction: { isExcluded: false, isOffered: true },
    });
  });

  it("offers only the merchant once the merchant is excluded", () => {
    expect(exclusionChoicesOf({ ...COUNTED, exclusion: "MERCHANT" })).toEqual({
      merchant: { isExcluded: true, isOffered: true },
      transaction: { isExcluded: true, isOffered: false },
    });
  });

  it("offers nothing on a transaction its account excludes, or a transfer", () => {
    const offered = [
      exclusionChoicesOf({ ...COUNTED, exclusion: "ACCOUNT" }),
      exclusionChoicesOf({ ...COUNTED, category: "internal-transfer" }),
    ].flatMap(({ merchant, transaction }) => [
      merchant.isOffered,
      transaction.isOffered,
    ]);

    expect(offered).toEqual([false, false, false, false]);
  });
});
