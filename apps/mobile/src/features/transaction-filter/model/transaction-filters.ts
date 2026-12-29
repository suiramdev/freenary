import { replacingField } from "@freenary/app-model/transaction-filter-list";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import type { TransactionDirection } from "@freenary/domain/taxonomy";
import type {
  TransactionFilter,
  TransactionFilterField,
} from "@freenary/domain/transaction-filters";
import { router } from "expo-router";
import { useSyncExternalStore } from "react";

import { createStore } from "@/shared/lib/store";

export type TransactionSort = "amount" | "date";

export interface TransactionFilters {
  direction: TransactionDirection | null;
  filters: readonly TransactionFilter[];
  month: BudgetMonth | null;
  search: string;
  sort: TransactionSort;
}

export const NO_TRANSACTION_FILTERS: TransactionFilters = {
  direction: null,
  filters: [],
  month: null,
  search: "",
  sort: "date",
};

const store = createStore<TransactionFilters>(NO_TRANSACTION_FILTERS);

export const useTransactionFilters = (): TransactionFilters =>
  useSyncExternalStore(store.subscribe, store.get);

export const currentTransactionFilters = store.get;

export const changeTransactionFilters = (
  change: Partial<TransactionFilters>
): void => {
  store.set({ ...store.get(), ...change });
};

export const clearTransactionFilters = (): void => {
  store.set(NO_TRANSACTION_FILTERS);
};

export const showTransactions = (preset: Partial<TransactionFilters>): void => {
  store.set({ ...NO_TRANSACTION_FILTERS, ...preset });
  router.navigate("/(tabs)/transactions");
};

export const withFieldFilter = (
  current: TransactionFilters,
  field: TransactionFilterField,
  filter: TransactionFilter | null
): TransactionFilters => ({
  ...current,
  filters:
    filter === null
      ? current.filters.filter((kept) => kept.field !== field)
      : replacingField(current.filters, filter),
});

export const hasActiveFilters = ({
  direction,
  filters,
  month,
  sort,
}: TransactionFilters): boolean =>
  direction !== null || month !== null || sort !== "date" || filters.length > 0;
