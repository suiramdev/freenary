import { todayLocal } from "@freenary/app-model/calendar-day";
import { transactionDaysOf } from "@freenary/app-model/transaction-days";
import { useInfiniteQuery } from "@tanstack/react-query";

import { transactionsQueryOptions } from "@/entities/transaction";
import type { DayTotal, Transaction } from "@/entities/transaction";
import { dayLabel } from "@/shared/lib/day-label";

export interface AccountDay {
  data: Transaction[];
  key: string;
  label: string;
  totals: DayTotal[];
}

export const useAccountTransactions = (accountId: string) => {
  const query = useInfiniteQuery(
    transactionsQueryOptions({
      accountId,
      filters: [],
      period: null,
      search: "",
      sort: "date",
    })
  );

  const today = todayLocal();
  const transactions = query.data?.pages.flatMap((page) => page.transactions);

  return {
    days: transactionDaysOf(transactions ?? []).map(
      ({ day, totals, transactions: listed }): AccountDay => ({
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
    query,
  };
};
