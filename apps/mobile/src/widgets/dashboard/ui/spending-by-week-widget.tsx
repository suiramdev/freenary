import {
  STACKED_CATEGORIES_SHOWN,
  stackedWeeks,
} from "@freenary/app-model/dashboard-finance";
import type { SpendingByWeek } from "@freenary/app-model/dashboard-outputs";
import { Temporal } from "temporal-polyfill";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { BarChart, ChartLegend } from "@/shared/ui/charts";

import { useSpendingByWeek } from "../model/queries";
import { UnconvertedNote } from "./unconverted-note";
import { WidgetBody, WidgetCard, WidgetHint, WidgetNote } from "./widget-card";

const LOADING_HEIGHT = 200;

const WeeksChart = ({
  spending: { currency, unconvertedCount, weeks },
}: {
  spending: SpendingByWeek;
}) => {
  const colors = useColors();
  const colorOf = useCategoryColor();
  const stacked = stackedWeeks(weeks, STACKED_CATEGORIES_SHOWN);

  if (stacked.weeks.every(({ totalMinor }) => totalMinor <= 0)) {
    return <WidgetNote>{m.widget_spending_empty()}</WidgetNote>;
  }

  const hasOther = stacked.weeks.some(({ otherMinor }) => otherMinor > 0);
  const series = [
    ...stacked.categories.map((category) => ({
      color: colorOf(category),
      id: category,
      label: categoryLabel(category),
    })),
    ...(hasOther
      ? [
          {
            color: colors.category.grey,
            id: "other",
            label: m.widget_spending_other(),
          },
        ]
      : []),
  ];

  return (
    <>
      <BarChart
        accessibilityLabel={m.widget_spending_chart_label()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        groups={stacked.weeks.map(({ amounts, otherMinor, start }) => ({
          id: start,
          label: Temporal.PlainDate.from(start).toLocaleString(getLocale(), {
            day: "numeric",
            month: "short",
          }),
          values: [
            ...stacked.categories.map((category) => amounts[category] ?? 0),
            ...(hasOther ? [otherMinor] : []),
          ],
        }))}
        layout="stacked"
        series={series}
        totalLabel={m.widget_spending_week_total()}
      />
      <ChartLegend entries={series} />
      <UnconvertedNote counts={{ transactions: unconvertedCount }} />
    </>
  );
};

export const SpendingByWeekWidget = ({
  title,
  today,
  weeks,
}: {
  title?: string;
  today: Temporal.PlainDate;
  weeks: number;
}) => (
  <WidgetCard
    title={title ?? m.widget_spending_by_week_title()}
    trailing={<WidgetHint>{m.widget_last_weeks({ count: weeks })}</WidgetHint>}
  >
    <WidgetBody
      errorMessage={m.widget_spending_error()}
      loadingHeight={LOADING_HEIGHT}
      loadingLabel={m.widget_spending_loading()}
      query={useSpendingByWeek(today, weeks)}
    >
      {(spending) => <WeeksChart spending={spending} />}
    </WidgetBody>
  </WidgetCard>
);
