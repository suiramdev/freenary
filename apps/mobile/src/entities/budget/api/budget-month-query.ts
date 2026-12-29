import {
  budgetMonthRuleOf,
  CALENDAR_BUDGET_MONTH,
} from "@freenary/domain/budget-month";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";

export const budgetMonthQueryOptions = () =>
  orpc.settings.getBudgetMonth.queryOptions();

export const useBudgetMonth = () => {
  const query = useQuery(budgetMonthQueryOptions());

  return {
    isKnown: query.data !== undefined || query.isError,
    rule: query.data ? budgetMonthRuleOf(query.data) : CALENDAR_BUDGET_MONTH,
  };
};
