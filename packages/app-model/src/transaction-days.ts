import type { Temporal } from "temporal-polyfill";

import { bankDayOf } from "./calendar-day";
import { countsInListTotals } from "./transaction";
import type { Transaction } from "./transaction";

export interface TransactionDay<Listed extends Transaction> {
  day: Temporal.PlainDate;
  totals: { currency: string; total: number }[];
  transactions: Listed[];
}

const totalsOf = (transactions: readonly Transaction[]) => {
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    const { amount, currency } = transaction;
    const counted = countsInListTotals(transaction) ? amount : 0;

    totals.set(currency, (totals.get(currency) ?? 0) + counted);
  }

  return [...totals].map(([currency, total]) => ({ currency, total }));
};

export const transactionDaysOf = <Listed extends Transaction>(
  transactions: readonly Listed[]
): TransactionDay<Listed>[] => {
  const days: Omit<TransactionDay<Listed>, "totals">[] = [];

  for (const transaction of transactions) {
    const day = bankDayOf(transaction.date);
    const last = days.at(-1);

    if (last?.day.equals(day)) {
      last.transactions.push(transaction);
    } else {
      days.push({ day, transactions: [transaction] });
    }
  }

  return days.map((entry) => ({
    ...entry,
    totals: totalsOf(entry.transactions),
  }));
};
