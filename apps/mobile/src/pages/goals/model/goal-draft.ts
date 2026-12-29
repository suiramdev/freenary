import { minorAmountOf } from "@freenary/app-model/amount-input";
import type { SavingCategory } from "@freenary/domain/account-types";
import { MAX_SAVINGS_GOAL_ACCOUNTS } from "@freenary/domain/savings-goals";
import type { Temporal } from "temporal-polyfill";

export type Follows = "accounts" | "category";

export interface GoalDraft {
  accountIds: readonly string[];
  amount: string;
  category: SavingCategory;
  follows: Follows;
  name: string;
  targetDate: Temporal.PlainDate | null;
}

export type GoalProblem = "accounts" | "amount" | "name";

export const NEW_GOAL: GoalDraft = {
  accountIds: [],
  amount: "",
  category: "savings",
  follows: "accounts",
  name: "",
  targetDate: null,
};

export const toggleAccount = (
  accountIds: readonly string[],
  id: string
): readonly string[] => {
  if (accountIds.includes(id)) {
    return accountIds.filter((kept) => kept !== id);
  }

  return accountIds.length < MAX_SAVINGS_GOAL_ACCOUNTS
    ? [...accountIds, id]
    : accountIds;
};

export const goalProblems = (
  { accountIds, amount, follows, name }: GoalDraft,
  currency: string
): ReadonlySet<GoalProblem> => {
  const problems = new Set<GoalProblem>();
  const targetMinor = minorAmountOf(amount, currency);

  if (name.trim() === "") {
    problems.add("name");
  }

  if (!Number.isSafeInteger(targetMinor) || targetMinor <= 0) {
    problems.add("amount");
  }

  if (follows === "accounts" && accountIds.length === 0) {
    problems.add("accounts");
  }

  return problems;
};

export const goalInputOf = (
  { accountIds, amount, category, follows, name, targetDate }: GoalDraft,
  currency: string
) => ({
  accountIds: follows === "accounts" ? [...accountIds] : [],
  category: follows === "category" ? category : null,
  name: name.trim(),
  targetDate: targetDate?.toString() ?? null,
  targetMinor: minorAmountOf(amount, currency),
});
