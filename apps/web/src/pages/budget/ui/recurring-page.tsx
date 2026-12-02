import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@freenary/ui/components/empty";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@freenary/ui/components/toggle-group";
import { RiRepeatLine } from "@remixicon/react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useCallback, useMemo } from "react";
import type { CategoryFilter } from "@/entities/category";
import type { UpcomingPayment } from "@/entities/recurring";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { useNow } from "@/shared/lib/calendar-day";
import type { AmountRange } from "@/shared/lib/text";
import { PRESS_MOTION } from "@/shared/ui/list-controls";
import { UnconvertedNote } from "@/shared/ui/unconverted-note";
import {
  calendarMonthDays,
  recurringInsights,
  recurringSummary,
} from "../model/recurring";
import type {
  RecurrenceConfidence,
  RecurrenceFrequency,
} from "../model/recurring";
import {
  filterRecurringItems,
  groupRecurringItems,
} from "../model/recurring-filters";
import { BUDGET_SEARCH_DEFAULTS, RECURRING_DISPLAYS } from "../model/search";
import type { RecurringDisplay } from "../model/search";
import { useBudgetCurrency } from "../model/use-budget-currency";
import { useRecurringView } from "../model/use-recurring-view";
import { useSyncProgress } from "../model/use-sync-progress";
import { RecurringCalendar } from "./recurring-calendar";
import { RecurringCharts } from "./recurring-charts";
import { RecurringInsights } from "./recurring-insights";
import { RecurringKpiStrip } from "./recurring-kpi-strip";
import { RecurringList } from "./recurring-list";

const DISPLAY_LABELS = {
  calendar: m.budget_recurring_display_calendar,
  list: m.budget_recurring_display_list,
} satisfies Record<RecurringDisplay, () => string>;

export const RecurringPage = () => {
  const {
    applyPatch,
    calendarMonth,
    calendarYear,
    companion,
    display,
    filter,
    kind,
    searchQuery,
    setSearchQuery,
    sort,
    view,
  } = useRecurringView();
  const recurringQuery = useQuery(orpc.budget.getRecurring.queryOptions());
  const { data: recurring } = recurringQuery;
  const { isError } = recurringQuery;
  const accountsQuery = useQuery(orpc.budget.getAccounts.queryOptions());
  const syncProgress = useSyncProgress();
  const isAwaitingFirstData =
    syncProgress !== null &&
    accountsQuery.isSuccess &&
    accountsQuery.data.firstTransactionDate === null;
  const isPending = recurringQuery.isLoading || isAwaitingFirstData;
  const now = useNow();
  const asOf = useMemo(
    () => (recurring ? new Date(recurring.asOf) : now),
    [now, recurring]
  );
  const derived = useMemo(
    () =>
      recurring
        ? {
            insights: recurringInsights(recurring, asOf),
            summary: recurringSummary(recurring, asOf),
          }
        : null,
    [asOf, recurring]
  );
  const budgetCurrency = useBudgetCurrency();
  const currency = recurring?.currency ?? budgetCurrency;
  const groups = useMemo(
    () => groupRecurringItems(recurring?.items ?? [], filter, sort, currency),
    [currency, recurring, filter, sort]
  );
  const shownYear = calendarYear ?? asOf.getFullYear();
  const shownMonth = calendarMonth ?? asOf.getMonth();
  const calendarDays = useMemo(
    () =>
      recurring
        ? calendarMonthDays(
            {
              ...recurring,
              items: filterRecurringItems(recurring.items, filter, currency),
            },
            asOf,
            shownYear,
            shownMonth
          )
        : [],
    [asOf, currency, filter, recurring, shownMonth, shownYear]
  );
  const handleCategoriesChange = useCallback(
    (next: CategoryFilter) =>
      applyPatch({ rcat: next.categories, rgrp: next.groups }),
    [applyPatch]
  );
  const handleAmountChange = useCallback(
    (next: AmountRange) => applyPatch({ rmax: next.max, rmin: next.min }),
    [applyPatch]
  );
  const handleFrequenciesChange = useCallback(
    (next: RecurrenceFrequency[]) => applyPatch({ rfreq: next }),
    [applyPatch]
  );
  const handleConfidencesChange = useCallback(
    (next: RecurrenceConfidence[]) => applyPatch({ rconf: next }),
    [applyPatch]
  );
  const handleClearFilters = useCallback(
    () =>
      applyPatch({
        rcat: [],
        rconf: [],
        rfreq: [],
        rgrp: [],
        rmax: BUDGET_SEARCH_DEFAULTS.rmax,
        rmin: BUDGET_SEARCH_DEFAULTS.rmin,
      }),
    [applyPatch]
  );
  const handleDisplayChange = useCallback(
    ([next]: string[]) => {
      const chosen = RECURRING_DISPLAYS.find(
        (candidate) => candidate === next
      );
      if (chosen) {
        applyPatch({ rdisplay: chosen });
      }
    },
    [applyPatch]
  );
  const handleMonthChange = useCallback(
    (year: number, month: number) =>
      applyPatch({ rmonth: month, ryear: year }),
    [applyPatch]
  );
  const handleOpenPayment = useCallback(
    (payment: UpcomingPayment) =>
      applyPatch({ rdisplay: "list", rq: payment.label }),
    [applyPatch]
  );

  if (
    recurring !== undefined &&
    recurring.items.length === 0 &&
    !isAwaitingFirstData
  ) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <p className="text-muted-foreground text-xs">
          {m.budget_recurring_scope()}
        </p>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RiRepeatLine />
            </EmptyMedia>
            <EmptyTitle>{m.budget_recurring_empty_title()}</EmptyTitle>
            <EmptyDescription>
              {m.budget_recurring_empty_body()}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }
  return (
    <div className="flex flex-1 flex-col gap-6">
      <p className="text-muted-foreground text-xs">
        {m.budget_recurring_scope()}
      </p>
      <RecurringInsights
        currency={currency}
        insights={derived?.insights ?? []}
        isPending={isPending}
      />
      <RecurringKpiStrip
        currency={currency}
        isError={isError}
        isPending={isPending}
        summary={derived?.summary}
      />
      {recurring && derived ? (
        <UnconvertedNote
          className="-mt-3"
          counts={{
            balances: recurring.unconvertedBalanceCount,
            payments: derived.summary.unconvertedItemCount,
            transactions: recurring.unconvertedCount,
          }}
        />
      ) : null}
      <RecurringCharts
        companion={companion}
        data={recurring}
        isError={isError}
        isPending={isPending}
        onCompanionChange={(next) => applyPatch({ rcomp: next })}
        onViewChange={(next) => applyPatch({ rview: next })}
        view={view}
      />
      <ToggleGroup
        aria-label={m.budget_recurring_display_label()}
        onValueChange={handleDisplayChange}
        size="sm"
        spacing={0}
        value={[display]}
        variant="outline"
      >
        {RECURRING_DISPLAYS.map((candidate) => (
          <ToggleGroupItem
            render={<motion.button {...PRESS_MOTION} />}
            key={candidate}
            value={candidate}
          >
            {DISPLAY_LABELS[candidate]()}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {display === "calendar" ? (
        <RecurringCalendar
          currency={currency}
          days={calendarDays}
          month={shownMonth}
          onMonthChange={handleMonthChange}
          onOpenPayment={handleOpenPayment}
          year={shownYear}
        />
      ) : (
        <RecurringList
          asOf={asOf}
          currency={currency}
          filter={filter}
          groups={groups}
          isError={isError}
          isPending={isPending}
          kind={kind}
          onAmountChange={handleAmountChange}
          onCategoriesChange={handleCategoriesChange}
          onClearFilters={handleClearFilters}
          onConfidencesChange={handleConfidencesChange}
          onFrequenciesChange={handleFrequenciesChange}
          onKindChange={(next) => applyPatch({ rkind: next })}
          onSearchChange={setSearchQuery}
          onSortChange={(next) => applyPatch({ rsort: next })}
          search={searchQuery}
          sort={sort}
        />
      )}
    </div>
  );
};
