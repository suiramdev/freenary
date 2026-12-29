import { localDayOfDate } from "@freenary/app-model/date-boundary";
import {
  forecastSeries,
  frequencyCostPoints,
  recurringByCategory,
  recurringInsights,
  recurringSummary,
} from "@freenary/app-model/recurring";
import {
  filterRecurringItems,
  groupRecurringItems,
} from "@freenary/app-model/recurring-filters";
import type {
  RecurringFilter,
  RecurringSortMode,
} from "@freenary/app-model/recurring-filters";
import type { RecurringData } from "@freenary/app-model/upcoming-payments";
import { useState } from "react";

import { UnconvertedNote } from "@/widgets/dashboard";

import { insightTextOf } from "../model/insight-text";
import { CategoryShares } from "./category-shares";
import { ChartCard } from "./chart-card";
import type { RecurringView } from "./chart-card";
import { CostChart } from "./cost-chart";
import { ForecastChart } from "./forecast-chart";
import { RecurringList } from "./recurring-list";
import { RecurringStats } from "./recurring-stats";
import { TrendChart } from "./trend-chart";
import { UpcomingBills } from "./upcoming-bills";

export const RecurringOverview = ({
  filter,
  isFiltered,
  recurring,
  sort,
}: {
  filter: RecurringFilter;
  isFiltered: boolean;
  recurring: RecurringData;
  sort: RecurringSortMode;
}) => {
  const [view, setView] = useState<RecurringView>("trend");
  const { currency } = recurring;
  const asOf = localDayOfDate(recurring.asOf);
  const summary = recurringSummary(recurring, asOf);
  const insights = recurringInsights(recurring, asOf);
  const items = filterRecurringItems(recurring.items, filter, currency);
  const unconverted = (
    <UnconvertedNote
      counts={{
        balances: recurring.unconvertedBalanceCount,
        payments: summary.unconvertedItemCount,
        transactions: recurring.unconvertedCount,
      }}
    />
  );

  if (view === "forecast") {
    return (
      <>
        <ChartCard onChange={setView} view={view}>
          <ForecastChart
            currency={currency}
            insight={insightTextOf(insights, "due-soon", currency)}
            points={forecastSeries(recurring, asOf)}
          />
          {unconverted}
        </ChartCard>
        <UpcomingBills asOf={asOf} recurring={{ ...recurring, items }} />
      </>
    );
  }

  if (view === "cost") {
    return (
      <>
        <ChartCard onChange={setView} view={view}>
          <CostChart
            currency={currency}
            insight={insightTextOf(insights, "top-annual", currency)}
            rows={frequencyCostPoints(items)}
          />
          {unconverted}
        </ChartCard>
        <CategoryShares
          currency={currency}
          rows={recurringByCategory(
            items.filter(({ kind }) => kind === "fixed")
          )}
        />
      </>
    );
  }

  return (
    <>
      <RecurringStats currency={currency} summary={summary} />
      <ChartCard onChange={setView} view={view}>
        <TrendChart
          currency={currency}
          insight={insightTextOf(insights, "trend", currency)}
          monthly={recurring.monthly}
        />
        {unconverted}
      </ChartCard>
      <RecurringList
        currency={currency}
        groups={groupRecurringItems(recurring.items, filter, sort, currency)}
        isFiltered={isFiltered}
      />
    </>
  );
};
