import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";

import type { SavingsGoal } from "../api/savings-goal-queries";

const PERCENT = 100;

export const formatTargetDate = (isoDay: string): string =>
  Temporal.PlainDate.from(isoDay).toLocaleString(getLocale(), {
    dateStyle: "long",
  });

export const goalStatusText = (goal: SavingsGoal, currency: string): string => {
  if (goal.followsNothing) {
    return m.goals_status_follows_nothing();
  }

  if (goal.reached) {
    return m.goals_status_reached();
  }

  const left = formatCurrency(goal.leftMinor, currency);

  if (goal.targetDate === null) {
    return m.goals_status_left({ left });
  }

  const date = formatTargetDate(goal.targetDate);

  return goal.monthlyNeededMinor === null
    ? m.goals_status_overdue({ date, left })
    : m.mobile_goals_status_monthly({
        amount: formatCurrency(goal.monthlyNeededMinor, currency),
        date,
      });
};

export const goalPercent = ({
  savedMinor,
  targetMinor,
}: Pick<SavingsGoal, "savedMinor" | "targetMinor">): number =>
  Math.min(PERCENT, Math.max(0, (savedMinor / targetMinor) * PERCENT));
