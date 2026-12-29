import { describe, expect, it } from "bun:test";

import { Temporal } from "temporal-polyfill";

import type { Transaction } from "@/entities/transaction";

import { daySectionsOf } from "./day-sections";

const TODAY = Temporal.PlainDate.from("2026-12-10");

const transaction = (
  id: string,
  day: string,
  amount: number,
  overrides: Partial<Transaction> = {}
): Transaction => ({
  accountId: "current",
  amount,
  category: "groceries",
  counterpartyName: "Monoprix",
  currency: "EUR",
  date: `${day}T00:00:00.000Z`,
  derivedCategory: "groceries",
  description: "CB MONOPRIX",
  id,
  normalisedDescriptor: "monoprix",
  ...overrides,
});

describe("daySectionsOf", () => {
  it("groups the transactions of a day and totals what counts", () => {
    const sections = daySectionsOf(
      [
        transaction("a", "2026-12-10", -480),
        transaction("b", "2026-12-10", -4600),
        transaction("c", "2026-12-10", -20_000, { exclusion: "TRANSACTION" }),
        transaction("d", "2026-12-09", -6420),
      ],
      TODAY,
      "en"
    );

    expect(
      sections.map(({ data: rows, label, totals }) => ({
        ids: rows.map(({ id }) => id),
        label,
        totals,
      }))
    ).toEqual([
      {
        ids: ["a", "b", "c"],
        label: "Today",
        totals: [{ currency: "EUR", total: -5080 }],
      },
      {
        ids: ["d"],
        label: "Yesterday",
        totals: [{ currency: "EUR", total: -6420 }],
      },
    ]);
  });

  it("keeps a total per currency and names the year of an older day", () => {
    const [section] = daySectionsOf(
      [
        transaction("a", "2025-03-04", -100),
        transaction("b", "2025-03-04", -200, { currency: "USD" }),
      ],
      TODAY,
      "en"
    );

    expect(section?.label).toBe("Tuesday, March 4, 2025");
    expect(section?.totals).toEqual([
      { currency: "EUR", total: -100 },
      { currency: "USD", total: -200 },
    ]);
  });
});
