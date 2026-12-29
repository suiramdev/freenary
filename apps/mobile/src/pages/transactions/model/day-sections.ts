import { bankDayOf } from "@freenary/app-model/calendar-day";
import { countsInListTotals } from "@freenary/app-model/transaction";
import type { Temporal } from "temporal-polyfill";

import type { DayTotal, Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import type { Locale } from "@/paraglide/runtime.js";

export interface DaySection {
  data: Transaction[];
  key: string;
  label: string;
  totals: DayTotal[];
}

export const dayLabel = (
  day: Temporal.PlainDate,
  today: Temporal.PlainDate,
  locale: Locale
): string => {
  if (day.equals(today)) {
    return m.budget_group_today();
  }

  if (day.equals(today.subtract({ days: 1 }))) {
    return m.budget_group_yesterday();
  }

  return day.toLocaleString(locale, {
    day: "numeric",
    month: "long",
    weekday: "long",
    year: day.year === today.year ? undefined : "numeric",
  });
};

const addToTotals = (
  totals: DayTotal[],
  transaction: Transaction
): DayTotal[] => {
  const amount = countsInListTotals(transaction) ? transaction.amount : 0;
  const isKnown = totals.some(
    ({ currency }) => currency === transaction.currency
  );

  return isKnown
    ? totals.map((entry) =>
        entry.currency === transaction.currency
          ? { ...entry, total: entry.total + amount }
          : entry
      )
    : [...totals, { currency: transaction.currency, total: amount }];
};

export const daySectionsOf = (
  transactions: readonly Transaction[],
  today: Temporal.PlainDate,
  locale: Locale
): DaySection[] => {
  const sections: DaySection[] = [];

  for (const transaction of transactions) {
    const day = bankDayOf(transaction.date);
    const isoDay = day.toString();
    const last = sections.at(-1);

    if (last?.key.startsWith(isoDay)) {
      last.data.push(transaction);
      last.totals = addToTotals(last.totals, transaction);
    } else {
      sections.push({
        data: [transaction],
        key: `${isoDay}-${transaction.id}`,
        label: dayLabel(day, today, locale),
        totals: addToTotals([], transaction),
      });
    }
  }

  return sections;
};
