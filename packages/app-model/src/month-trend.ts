import type { BudgetMonthRule } from "@freenary/domain/budget-month";
import type { Temporal } from "temporal-polyfill";

import { spendingPace } from "./dashboard-finance";
import type { CashFlow } from "./dashboard-finance";

export interface MonthTrendRow {
  currentMinor: number;
  date: Temporal.PlainDate;
  previousMinor: number;
}

export interface MonthTrend {
  end: Temporal.PlainDate;
  projectedMinor: number;
  rows: MonthTrendRow[];
  start: Temporal.PlainDate;
  todayIndex: number;
}

export const monthTrendOf = ({
  current,
  previous,
  rule,
  today,
}: {
  current: Pick<CashFlow, "periods">;
  previous: Pick<CashFlow, "periods">;
  rule: BudgetMonthRule;
  today: Temporal.PlainDate;
}): MonthTrend => {
  const pace = spendingPace(current.periods, previous.periods, today, rule);
  const elapsed = pace.points.length;
  const dailyRate = elapsed > 0 ? pace.currentToDateMinor / elapsed : 0;
  const start = today.subtract({ days: elapsed - 1 });

  return {
    end: start.add({ days: pace.monthDays - 1 }),
    projectedMinor: Math.round(dailyRate * pace.monthDays),
    rows: pace.previousByDay.map((previousMinor, index) => ({
      currentMinor:
        pace.points[index]?.currentMinor ??
        Math.round(pace.currentToDateMinor + dailyRate * (index + 1 - elapsed)),
      date: start.add({ days: index }),
      previousMinor,
    })),
    start,
    todayIndex: elapsed - 1,
  };
};
