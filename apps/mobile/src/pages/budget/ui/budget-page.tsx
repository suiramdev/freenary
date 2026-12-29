import { plannedLines } from "@freenary/app-model/dashboard-finance";
import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { ListMessage, OfflineBanner, Segmented, Text } from "@/shared/ui";

import { openCategory } from "../model/open-category";
import { useMonthOverview } from "../model/use-month-overview";
import type { MonthOverview } from "../model/use-month-overview";
import { BudgetLines } from "./budget-lines";
import { BudgetSkeleton } from "./budget-skeleton";
import { BudgetSummary } from "./budget-summary";
import { MoneyFlow } from "./money-flow";
import { MonthSwitcher } from "./month-switcher";
import { NoBudget } from "./no-budget";
import { SpendingBreakdown } from "./spending-breakdown";

type BudgetView = "breakdown" | "flow" | "lines";

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: 16,
    paddingBottom: 48,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  edit: { justifyContent: "center", minHeight: 44, paddingHorizontal: 8 },
  stale: { opacity: 0.5 },
  views: { gap: 16 },
});

const EditButton = () => {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/budget/edit")}
      style={styles.edit}
    >
      <Text weight="medium">{m.mobile_budget_edit()}</Text>
    </Pressable>
  );
};

const renderEditButton = () => <EditButton />;

const BudgetHeader = ({ canEdit }: { canEdit: boolean }) => {
  const router = useRouter();
  const colors = useColors();

  return (
    <Stack.Screen
      options={{
        title: m.home_budget_title(),
        ...(Platform.OS === "ios"
          ? {
              unstable_headerRightItems: () =>
                canEdit
                  ? [
                      {
                        label: m.mobile_budget_edit(),
                        onPress: () => router.push("/budget/edit"),
                        tintColor: colors.foreground,
                        type: "button" as const,
                      },
                    ]
                  : [],
            }
          : { headerRight: canEdit ? renderEditButton : undefined }),
      }}
    />
  );
};

const MonthBudget = ({
  month,
  onViewChange,
  overview,
  view,
}: {
  month: BudgetMonth;
  onViewChange: (view: BudgetView) => void;
  overview: MonthOverview;
  view: BudgetView;
}) => {
  const { categories, currency, unconvertedCount } = overview.budgetVsActual;
  const totals = budgetTotalsOf(categories);
  const lines = plannedLines(categories).toSorted(
    (left, right) => right.actual / right.planned - left.actual / left.planned
  );

  const open = (category: string) => openCategory(category, month);
  const views = {
    breakdown: <SpendingBreakdown onOpen={open} overview={overview} />,
    flow: <MoneyFlow month={month} overview={overview} />,
    lines: totals ? (
      <BudgetLines currency={currency} lines={lines} onOpen={open} />
    ) : (
      <NoBudget />
    ),
  };

  return (
    <>
      {view === "lines" && totals ? (
        <BudgetSummary overview={overview} totals={totals} />
      ) : null}
      <Segmented
        label={m.budget_view_switch_label()}
        onChange={onViewChange}
        segments={[
          { label: m.home_budget_title(), value: "lines" },
          { label: m.mobile_budget_view_flow(), value: "flow" },
          { label: m.mobile_budget_view_breakdown(), value: "breakdown" },
        ]}
        value={view}
      />
      {views[view]}
      {unconvertedCount > 0 ? (
        <Text size="footnote" tone="muted">
          {m.unconverted_transactions({ count: unconvertedCount })}
        </Text>
      ) : null}
    </>
  );
};

export const BudgetPage = () => {
  const colors = useColors();
  const [chosen, setChosen] = useState<BudgetMonth | null>(null);
  const [view, setView] = useState<BudgetView>("lines");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { month, next, previous, query } = useMonthOverview(chosen);
  const overview = query.data;
  const hasBudget =
    overview !== undefined &&
    budgetTotalsOf(overview.budgetVsActual.categories) !== null;

  const hasMovements =
    overview !== undefined &&
    overview.sankey.totalIncome + overview.sankey.totalExpenses > 0;

  const refresh = async () => {
    setIsRefreshing(true);
    await invalidateBudgetData();
    setIsRefreshing(false);
  };

  const body = () => {
    if (overview && !hasBudget && !hasMovements && chosen === null) {
      return <NoBudget />;
    }

    if (query.isError && !overview) {
      return (
        <ListMessage
          action={{
            label: m.query_error_retry(),
            loading: query.isFetching,
            onPress: () => {
              void query.refetch();
            },
          }}
          icon="circle-alert"
          title={m.mobile_budget_load_error()}
        />
      );
    }

    return (
      <>
        <MonthSwitcher
          month={month}
          next={next}
          onChange={setChosen}
          previous={previous}
        />
        {overview ? (
          <View style={[styles.views, query.isPlaceholderData && styles.stale]}>
            <MonthBudget
              month={month}
              onViewChange={setView}
              overview={overview}
              view={view}
            />
          </View>
        ) : (
          <BudgetSkeleton />
        )}
      </>
    );
  };

  return (
    <>
      <BudgetHeader canEdit={hasBudget} />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refresh();
            }}
            refreshing={isRefreshing}
            tintColor={colors.mutedForeground}
          />
        }
        style={{ backgroundColor: colors.nativeGround }}
      >
        <OfflineBanner loadedAt={query.dataUpdatedAt} />
        {body()}
      </ScrollView>
    </>
  );
};
