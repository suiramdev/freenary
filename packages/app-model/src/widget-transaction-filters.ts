import type { SpendingCategory } from "@freenary/domain/taxonomy";
import type { TransactionFilter } from "@freenary/domain/transaction-filters";

export const transactionFiltersOf = (
  categories: SpendingCategory[] | undefined
): TransactionFilter[] | undefined =>
  categories && categories.length > 0
    ? [{ field: "category", operator: "isAnyOf", values: categories }]
    : undefined;
