import { minorAmountOf } from "@freenary/app-model/amount-input";
import {
  budgetLineKindOf,
  MAX_AMOUNT_MINOR_UNITS,
} from "@freenary/domain/budget-profile";
import type { BudgetLineKind } from "@freenary/domain/budget-profile";
import type { CategoryEntry } from "@freenary/domain/categories";
import { isSpendingCategory } from "@freenary/domain/taxonomy";

export interface BudgetLineDraft {
  amountInput: string;
  categoryKey: string;
  id: string;
  label: string;
}

export interface BudgetProfile {
  currency: string;
  lines: readonly {
    amount: number;
    categoryKey: string;
    id: string;
    label: string | null;
  }[];
}

export type LineProblem = "invalid" | "too-large";

export const draftLinesOf = (
  { currency, lines }: BudgetProfile,
  formatAmount: (minor: number, currency: string) => string
): BudgetLineDraft[] =>
  lines.map(({ amount, categoryKey, id, label }) => ({
    amountInput: formatAmount(amount, currency),
    categoryKey,
    id,
    label: label ?? "",
  }));

export const lineProblemOf = (
  { amountInput }: BudgetLineDraft,
  currency: string
): LineProblem | null => {
  const amount = minorAmountOf(amountInput, currency);

  if (Number.isNaN(amount) || amount < 0) {
    return "invalid";
  }

  return amount > MAX_AMOUNT_MINOR_UNITS ? "too-large" : null;
};

export const lineKindOf = (
  categoryKey: string,
  categories: readonly CategoryEntry[]
): BudgetLineKind =>
  budgetLineKindOf({
    categorySlug: isSpendingCategory(categoryKey) ? categoryKey : null,
    parentSlug:
      categories.find(({ key }) => key === categoryKey)?.parentKey ?? null,
  });

export const totalMinorOf = (
  lines: readonly BudgetLineDraft[],
  currency: string
): number =>
  lines
    .filter((line) => lineProblemOf(line, currency) === null)
    .reduce((sum, line) => sum + minorAmountOf(line.amountInput, currency), 0);
