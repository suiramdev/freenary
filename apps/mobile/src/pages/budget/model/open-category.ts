import { budgetMonthKey } from "@freenary/domain/budget-month";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import { router } from "expo-router";

export const openCategory = (category: string, month: BudgetMonth): void => {
  router.push({
    params: { category, month: budgetMonthKey(month) },
    pathname: "/budget/[category]",
  });
};
