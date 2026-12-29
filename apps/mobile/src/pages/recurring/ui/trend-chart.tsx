import { monthKeyLabel } from "@freenary/app-model/recurring";
import type { RecurringMonth } from "@freenary/app-model/recurring";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { BarChart, ChartLegend } from "@/shared/ui/charts";
import { WidgetNote } from "@/widgets/dashboard";

const MONTHS_SHOWN = 6;

const valuesOf = ({
  behavioralMinor,
  discretionaryMinor,
  fixedMinor,
}: RecurringMonth): number[] => [
  fixedMinor,
  behavioralMinor,
  discretionaryMinor,
];

export const TrendChart = ({
  currency,
  insight,
  monthly,
}: {
  currency: string;
  insight: string | null;
  monthly: readonly RecurringMonth[];
}) => {
  const colors = useColors();
  const months = monthly.slice(-MONTHS_SHOWN);

  if (months.every((month) => valuesOf(month).every((minor) => minor === 0))) {
    return <WidgetNote>{m.budget_recurring_trend_empty()}</WidgetNote>;
  }

  const series = [
    {
      color: colors.category.blue,
      id: "fixed",
      label: m.budget_recurring_series_fixed(),
    },
    {
      color: colors.category.orange,
      id: "behavioral",
      label: m.budget_recurring_series_behavioral(),
    },
    {
      color: colors.category.grey,
      id: "discretionary",
      label: m.budget_recurring_series_discretionary(),
    },
  ];

  return (
    <>
      <BarChart
        accessibilityLabel={m.mobile_recurring_trend_chart()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        groups={months.map((month) => ({
          id: month.month,
          label: monthKeyLabel(month.month, getLocale()),
          values: valuesOf(month),
        }))}
        layout="stacked"
        series={series}
      />
      <ChartLegend entries={series} />
      {insight ? <WidgetNote>{insight}</WidgetNote> : null}
    </>
  );
};
