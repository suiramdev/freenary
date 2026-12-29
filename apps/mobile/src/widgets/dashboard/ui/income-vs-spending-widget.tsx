import type { CashFlow } from "@freenary/app-model/dashboard-finance";
import { useState } from "react";
import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { BarChart, ChartLegend } from "@/shared/ui/charts";

import { useMonthlyCashFlow } from "../model/queries";
import { RangeMenu } from "./range-menu";
import { UnconvertedNote } from "./unconverted-note";
import { WidgetBody, WidgetCard, WidgetNote } from "./widget-card";

const RANGES = [3, 6, 12] as const;
const LOADING_HEIGHT = 200;

const monthOf = (label: string) => Temporal.PlainDate.from(`${label}-01`);

const MonthsChart = ({
  cashFlow: { currency, periods, unconvertedCount },
}: {
  cashFlow: CashFlow;
}) => {
  const colors = useColors();
  const locale = getLocale();
  const series = [
    { color: colors.category.green, id: "in", label: m.widget_money_in() },
    { color: colors.category.grey, id: "out", label: m.widget_money_out() },
  ];

  const savedMinor = periods.reduce(
    (total, period) => total + period.incoming - period.outgoing,
    0
  );

  const amount = formatCurrency(Math.abs(savedMinor), currency);

  return (
    <>
      <BarChart
        accessibilityLabel={m.widget_income_chart_label()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        groups={periods.map(({ incoming, label, outgoing }) => ({
          id: label,
          label: monthOf(label).toLocaleString(locale, { month: "short" }),
          title: monthOf(label).toLocaleString(locale, {
            month: "long",
            year: "numeric",
          }),
          values: [incoming, outgoing],
        }))}
        series={series}
      />
      <ChartLegend entries={series} />
      <WidgetNote>
        {savedMinor >= 0
          ? m.widget_income_saved({ amount })
          : m.widget_income_overspent({ amount })}
      </WidgetNote>
      <UnconvertedNote counts={{ transactions: unconvertedCount }} />
    </>
  );
};

export const IncomeVsSpendingWidget = ({
  months,
  title,
  today,
}: {
  months: number;
  title?: string;
  today: Temporal.PlainDate;
}) => {
  const [range, setRange] = useState(months);

  return (
    <WidgetCard
      title={title ?? m.widget_income_title()}
      trailing={
        <RangeMenu
          months={range}
          onChange={setRange}
          ranges={[...RANGES, months]}
        />
      }
    >
      <WidgetBody
        errorMessage={m.widget_income_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.widget_income_loading()}
        query={useMonthlyCashFlow(today, range)}
      >
        {(cashFlow) =>
          cashFlow.periods.length === 0 ? (
            <WidgetNote>{m.widget_income_empty()}</WidgetNote>
          ) : (
            <MonthsChart cashFlow={cashFlow} />
          )
        }
      </WidgetBody>
    </WidgetCard>
  );
};
