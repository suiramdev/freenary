import { todayLocal } from "@freenary/app-model/calendar-day";
import { transactionDaysOf } from "@freenary/app-model/transaction-days";
import { isSpendingCategory } from "@freenary/domain/taxonomy";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";

import { transactionsQueryOptions } from "@/entities/transaction";
import { dayLabel } from "@/shared/lib/day-label";

import { budgetMonthOfKey } from "../lib/budget-months";
import { useMonthOverview } from "./use-month-overview";

const FALLBACK_CATEGORY = "uncategorised";

export const useCategoryMonth = () => {
  const { category: named, month: monthKey } = useLocalSearchParams<{
    category: string;
    month?: string;
  }>();

  const category = isSpendingCategory(named) ? named : FALLBACK_CATEGORY;
  const {
    isKnown,
    month,
    query: overview,
    range,
  } = useMonthOverview(budgetMonthOfKey(monthKey));

  const query = useInfiniteQuery({
    ...transactionsQueryOptions({
      direction: "outgoing",
      filters: [{ field: "category", operator: "is", values: [category] }],
      period: range,
      search: "",
      sort: "date",
    }),
    enabled: isKnown,
  });

  const today = todayLocal();
  const transactions = query.data?.pages.flatMap((page) => page.transactions);

  return {
    category,
    days: transactionDaysOf(transactions ?? []).map(
      ({ day, totals, transactions: listed }) => ({
        data: listed,
        key: day.toString(),
        label: dayLabel(day, today),
        totals,
      })
    ),
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    },
    month,
    overview,
    query,
  };
};
