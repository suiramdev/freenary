import { describe, expect, it } from "bun:test";

import { patchCachedTransactions } from "./patch-pages";
import type { Transaction } from "./transaction";

const transaction = (id: string): Transaction => ({
  accountId: "current",
  amount: -2000,
  category: "groceries",
  counterpartyName: "Carrefour",
  currency: "EUR",
  date: "2026-10-01",
  derivedCategory: "groceries",
  description: "CB CARREFOUR",
  id,
  normalisedDescriptor: "carrefour",
});

describe("patchCachedTransactions", () => {
  it("changes the transaction in the page that lists it, and keeps the other pages", () => {
    const first = { transactions: [transaction("a"), transaction("b")] };
    const second = { transactions: [transaction("c")] };
    const patched = patchCachedTransactions({ pages: [first, second] }, "b", {
      category: "health",
    });

    expect(patched).toEqual({
      pages: [
        {
          transactions: [
            transaction("a"),
            { ...transaction("b"), category: "health" },
          ],
        },
        second,
      ],
    });
  });

  it("changes a transaction loaded on its own", () => {
    expect(
      patchCachedTransactions({ transactions: [transaction("a")] }, "a", {
        exclusion: "TRANSACTION",
      })
    ).toEqual({
      transactions: [{ ...transaction("a"), exclusion: "TRANSACTION" }],
    });
  });
});
