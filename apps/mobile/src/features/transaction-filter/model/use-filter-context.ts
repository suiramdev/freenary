import { bankDayOf, todayLocal } from "@freenary/app-model/calendar-day";
import {
  budgetMonthOfDay,
  budgetMonthRuleOf,
  CALENDAR_BUDGET_MONTH,
  shiftBudgetMonth,
} from "@freenary/domain/budget-month";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import { useQuery } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";

import { accountChoicesOf } from "./account-choices";

const MONTHS_LISTED = 12;
const DEFAULT_CURRENCY = "EUR";

export const useBudgetMonthRule = () => {
  const { data: setting } = useQuery(
    orpc.settings.getBudgetMonth.queryOptions()
  );

  return setting ? budgetMonthRuleOf(setting) : CALENDAR_BUDGET_MONTH;
};

const isBefore = (left: BudgetMonth, right: BudgetMonth): boolean =>
  left.year < right.year ||
  (left.year === right.year && left.month < right.month);

export const useFilterContext = () => {
  const rule = useBudgetMonthRule();
  const { data: overview } = useQuery(orpc.budget.getAccounts.queryOptions());
  const accounts = accountChoicesOf(overview?.accounts ?? []);
  const latest = budgetMonthOfDay(todayLocal(), rule);
  const first = overview?.firstTransactionDate
    ? budgetMonthOfDay(bankDayOf(overview.firstTransactionDate), rule)
    : latest;

  return {
    accountName: (accountId: string): string =>
      accounts.find((account) => account.id === accountId)?.name ??
      m.budget_filter_account_unknown(),
    accounts,
    currency: overview?.currency ?? DEFAULT_CURRENCY,
    months: Array.from({ length: MONTHS_LISTED }, (_, back) =>
      shiftBudgetMonth(latest, -back)
    ).filter((month) => !isBefore(month, first)),
  };
};
