import { describe, expect, it } from "bun:test";

import type { Transaction } from "./transaction";
import { transactionDaysOf } from "./transaction-days";

const transaction = (
  id: string,
  day: string,
  overrides: Partial<Transaction> = {}
): Transaction => ({
  amount: -100,
  category: "groceries",
  counterpartyName: null,
  currency: "EUR",
  date: `${day}T00:00:00.000Z`,
  derivedCategory: "groceries",
  description: "Bread",
  id,
  normalisedDescriptor: null,
  ...overrides,
});

describe("transactionDaysOf", () => {
  it("totals each day per currency, without what is excluded", () => {
    const days = transactionDaysOf([
      transaction("a", "2026-12-10"),
      transaction("b", "2026-12-10", { exclusion: "TRANSACTION" }),
      transaction("c", "2026-12-10", { currency: "USD" }),
      transaction("d", "2026-12-09"),
    ]);

    expect(
      days.map(({ day, totals, transactions }) => ({
        day: day.toString(),
        ids: transactions.map(({ id }) => id),
        totals,
      }))
    ).toEqual([
      {
        day: "2026-12-10",
        ids: ["a", "b", "c"],
        totals: [
          { currency: "EUR", total: -100 },
          { currency: "USD", total: -100 },
        ],
      },
      {
        day: "2026-12-09",
        ids: ["d"],
        totals: [{ currency: "EUR", total: -100 }],
      },
    ]);
  });
});
