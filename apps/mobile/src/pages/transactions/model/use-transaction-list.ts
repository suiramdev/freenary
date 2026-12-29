import { todayLocal } from "@freenary/app-model/calendar-day";
import { budgetMonthRange } from "@freenary/domain/budget-month";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useBudgetMonth } from "@/entities/budget";
import { transactionsQueryOptions } from "@/entities/transaction";
import { useTransactionFilters } from "@/features/transaction-filter";
import { getLocale } from "@/paraglide/runtime.js";

import { daySectionsOf } from "./day-sections";

const SEARCH_SETTLE_MS = 300;

const useSettledSearch = (search: string): string => {
  const [settled, setSettled] = useState(search);

  useEffect(() => {
    const timer = setTimeout(
      () => setSettled(search),
      search === "" ? 0 : SEARCH_SETTLE_MS
    );

    return () => clearTimeout(timer);
  }, [search]);

  return settled.trim();
};

export const useTransactionList = () => {
  const { direction, filters, month, search, sort } = useTransactionFilters();
  const { rule } = useBudgetMonth();
  const query = useInfiniteQuery(
    transactionsQueryOptions({
      direction: direction ?? undefined,
      filters,
      period: month === null ? null : budgetMonthRange(month, rule),
      search: useSettledSearch(search),
      sort,
    })
  );

  const transactions =
    query.data?.pages.flatMap((page) => page.transactions) ?? [];

  return {
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    },
    query,
    sections: daySectionsOf(transactions, todayLocal(), getLocale()),
  };
};
