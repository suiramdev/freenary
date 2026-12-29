import { utcDayRangeOf } from "@freenary/app-model/calendar-day";
import type { TransactionDirection } from "@freenary/domain/taxonomy";
import type { TransactionFilter } from "@freenary/domain/transaction-filters";
import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
} from "@tanstack/react-query";
import { Temporal } from "temporal-polyfill";

import { client, queryClient } from "@/shared/api";

import { patchCachedTransactions } from "../model/patch-pages";
import type { CachedTransactions } from "../model/patch-pages";
import type { Transaction } from "../model/transaction";
import { TRANSACTIONS_QUERY_KEY } from "./transaction-cache";

type TransactionsPage = Awaited<
  ReturnType<typeof client.budget.getTransactions>
>;

export interface DayRange {
  from: Temporal.PlainDate;
  to: Temporal.PlainDate;
}

export interface TransactionsInput {
  accountId?: string;
  direction?: TransactionDirection;
  filters: readonly TransactionFilter[];
  period: DayRange | null;
  search: string;
  sort: "amount" | "date";
}

const PAGE_SIZE = 50;

const EVERY_DAY: DayRange = {
  from: Temporal.PlainDate.from("1970-01-01"),
  to: Temporal.PlainDate.from("2100-01-01"),
};

// SAFETY: TanStack Query requires initialPageParam typed to match pageParam; undefined is the valid initial state
const INITIAL_PAGE_PARAM = undefined as string | undefined;

export const transactionsQueryOptions = ({
  accountId,
  direction,
  filters,
  period,
  search,
  sort,
}: TransactionsInput) => {
  const { from, to } = utcDayRangeOf(period ?? EVERY_DAY);

  // oxlint-disable-next-line sort-keys -- TanStack infers the page type from `queryFn`, so a later `getNextPageParam` reads its `lastPage`; alphabetical order puts it first, where the page is `unknown`.
  return infiniteQueryOptions({
    queryKey: [
      ...TRANSACTIONS_QUERY_KEY,
      {
        accountId,
        direction,
        filters,
        from: from.toISOString(),
        search,
        sort,
        to: to.toISOString(),
      },
    ],
    queryFn: ({ pageParam }) =>
      client.budget.getTransactions({
        accountId,
        cursor: pageParam,
        direction,
        filters: filters.length > 0 ? [...filters] : undefined,
        from,
        limit: PAGE_SIZE,
        search: search || undefined,
        sort,
        to,
      }),
    initialPageParam: INITIAL_PAGE_PARAM,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
    meta: { errorShownInline: true },
  });
};

const listedTransaction = (id: string): TransactionsPage | undefined => {
  for (const [, cached] of queryClient.getQueriesData<{
    pages?: TransactionsPage[];
  }>({ queryKey: TRANSACTIONS_QUERY_KEY })) {
    for (const page of cached?.pages ?? []) {
      const listed = page.transactions.find(
        (transaction) => transaction.id === id
      );

      if (listed) {
        return { ...page, nextCursor: null, transactions: [listed] };
      }
    }
  }

  return undefined;
};

export const transactionQueryOptions = (id: string) =>
  queryOptions({
    initialData: () => listedTransaction(id),
    initialDataUpdatedAt: 0,
    meta: { errorShownInline: true },
    queryFn: () =>
      client.budget.getTransactions({
        ...utcDayRangeOf(EVERY_DAY),
        limit: 1,
        transactionId: id,
      }),
    queryKey: [...TRANSACTIONS_QUERY_KEY, "one", id],
    select: ({ transactions }): Transaction | null => transactions[0] ?? null,
  });

export const patchTransaction = (
  id: string,
  change: Partial<Transaction>
): void => {
  queryClient.setQueriesData<CachedTransactions>(
    { queryKey: TRANSACTIONS_QUERY_KEY },
    (cached) => patchCachedTransactions(cached, id, change)
  );
};
