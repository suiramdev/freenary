import type { CashFlow } from "@freenary/app-model/dashboard-finance";
import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import { monthTrendOf } from "@freenary/app-model/month-trend";
import type { BudgetMonthRule } from "@freenary/domain/budget-month";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";
import { ChartLegend, LineChart } from "@/shared/ui/charts";
import {
  useMonthBudget,
  useMonthCashFlows,
  WidgetBody,
} from "@/widgets/dashboard";

const LOADING_HEIGHT = 230;

const dayLabel = (day: Temporal.PlainDate, month: "long" | "short") =>
  day.toLocaleString(getLocale(), { day: "numeric", month });

const monthName = (day: Temporal.PlainDate) =>
  day.toLocaleString(getLocale(), { month: "long" });

const MonthChart = ({
  current,
  plannedMinor,
  previous,
  rule,
  today,
}: {
  current: CashFlow;
  plannedMinor: number | undefined;
  previous: CashFlow;
  rule: BudgetMonthRule;
  today: Temporal.PlainDate;
}) => {
  const colors = useColors();
  const { currency } = current;
  const { end, projectedMinor, rows, start, todayIndex } = monthTrendOf({
    current,
    previous,
    rule,
    today,
  });

  const lastIndex = rows.length - 1;
  const series = [
    {
      color: colors.mutedForeground,
      id: "previous",
      label: monthName(start.subtract({ days: 1 })),
      points: rows.map(({ previousMinor }, x) => ({ x, y: previousMinor })),
      variant: "comparison" as const,
    },
    ...(plannedMinor === undefined
      ? []
      : [
          {
            color: colors.foreground,
            id: "budget",
            label: m.home_budget_title(),
            points: rows.map((_row, x) => ({ x, y: plannedMinor })),
            variant: "target" as const,
          },
        ]),
    {
      color: colors.brandPink,
      hasDot: true,
      id: "current",
      label: monthName(today),
      points: rows.map(({ currentMinor }, x) => ({ x, y: currentMinor })),
      projectedFrom: todayIndex,
    },
  ];

  return (
    <>
      <Text size="callout" tabular>
        {m.home_trends_projection({
          amount: formatCurrency(projectedMinor, currency),
          date: dayLabel(end, "long"),
        })}
      </Text>
      <LineChart
        accessibilityLabel={m.home_trends_month_chart_label()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        formatX={(index) => dayLabel(start.add({ days: index }), "long")}
        series={series}
        xLabels={[
          ...(todayIndex > 0
            ? [{ label: dayLabel(start, "short"), x: 0 }]
            : []),
          { label: m.home_trends_today(), x: todayIndex },
          ...(todayIndex < lastIndex
            ? [{ label: dayLabel(end, "short"), x: lastIndex }]
            : []),
        ]}
      />
      <ChartLegend
        entries={[
          { color: colors.brandPink, id: "current", label: monthName(today) },
          {
            color: colors.mutedForeground,
            id: "previous",
            label: monthName(start.subtract({ days: 1 })),
          },
          ...(plannedMinor === undefined
            ? []
            : [
                {
                  color: colors.foreground,
                  id: "budget",
                  label: m.home_trends_budget({
                    amount: formatCurrency(plannedMinor, currency),
                  }),
                },
              ]),
        ]}
      />
    </>
  );
};

export const MonthTrend = ({ today }: { today: Temporal.PlainDate }) => {
  const { current, previous, rule } = useMonthCashFlows(today);
  const { query: budget } = useMonthBudget(today);
  const plannedMinor = budget.data
    ? budgetTotalsOf(budget.data.categories)?.plannedMinor
    : undefined;

  const state = {
    errorMessage: m.home_spent_error(),
    loadingHeight: LOADING_HEIGHT,
    loadingLabel: m.home_trends_loading(),
  };

  return (
    <WidgetBody {...state} query={current}>
      {(thisMonth) => (
        <WidgetBody {...state} query={previous}>
          {(lastMonth) => (
            <MonthChart
              current={thisMonth}
              plannedMinor={plannedMinor}
              previous={lastMonth}
              rule={rule}
              today={today}
            />
          )}
        </WidgetBody>
      )}
    </WidgetBody>
  );
};
