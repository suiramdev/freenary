import {
  bankDayOf,
  todayLocal,
  utcDayRangeOf,
} from "@freenary/app-model/calendar-day";
import {
  budgetMonthOfDay,
  budgetMonthRange,
  shiftBudgetMonth,
} from "@freenary/domain/budget-month";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useBudgetMonth } from "@/entities/budget";
import { orpc } from "@/shared/api";

import { isEarlier } from "../lib/budget-months";

export const useMonthOverview = (chosen: BudgetMonth | null) => {
  const { isKnown, rule } = useBudgetMonth();
  const { data: accounts } = useQuery(orpc.budget.getAccounts.queryOptions());
  const current = budgetMonthOfDay(todayLocal(), rule);
  const month = chosen ?? current;
  const range = budgetMonthRange(month, rule);
  const first = accounts?.firstTransactionDate
    ? budgetMonthOfDay(bankDayOf(accounts.firstTransactionDate), rule)
    : current;

  const lastWithTransactions = accounts?.lastTransactionDate
    ? budgetMonthOfDay(bankDayOf(accounts.lastTransactionDate), rule)
    : current;

  const last = isEarlier(current, lastWithTransactions)
    ? lastWithTransactions
    : current;

  const query = useQuery({
    ...orpc.budget.getPeriodOverview.queryOptions({
      enabled: isKnown,
      input: { ...utcDayRangeOf(range), aggregation: "total" },
      placeholderData: keepPreviousData,
    }),
    meta: { errorShownInline: true },
  });

  return {
    isKnown,
    month,
    next: isEarlier(month, last) ? shiftBudgetMonth(month, 1) : null,
    previous: isEarlier(first, month) ? shiftBudgetMonth(month, -1) : null,
    query,
    range,
  };
};

export type MonthOverview = NonNullable<
  ReturnType<typeof useMonthOverview>["query"]["data"]
>;
