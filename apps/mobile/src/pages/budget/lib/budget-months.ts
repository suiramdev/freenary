import type { BudgetMonth } from "@freenary/domain/budget-month";
import { Temporal } from "temporal-polyfill";

const MONTHS_IN_A_YEAR = 12;

const MONTH_KEY = /^(?<year>\d{4})-(?<month>0[1-9]|1[0-2])$/u;

const placeOf = ({ month, year }: BudgetMonth): number =>
  year * MONTHS_IN_A_YEAR + month;

export const isEarlier = (left: BudgetMonth, right: BudgetMonth): boolean =>
  placeOf(left) < placeOf(right);

export const budgetMonthOfKey = (
  key: string | undefined
): BudgetMonth | null => {
  const parts = key?.match(MONTH_KEY)?.groups;

  return parts
    ? { month: Number(parts.month) - 1, year: Number(parts.year) }
    : null;
};

export const monthNameOf = (
  { month, year }: BudgetMonth,
  locale: string
): string =>
  Temporal.PlainDate.from({ day: 1, month: month + 1, year }).toLocaleString(
    locale,
    { month: "long" }
  );
