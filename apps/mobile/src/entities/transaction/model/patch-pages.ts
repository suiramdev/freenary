import type { Transaction } from "./transaction";

interface Page {
  transactions: readonly Transaction[];
}

export interface CachedTransactions {
  pages?: readonly Page[];
  transactions?: readonly Transaction[];
}

const patchList = (
  transactions: readonly Transaction[],
  id: string,
  change: Partial<Transaction>
): readonly Transaction[] =>
  transactions.some((transaction) => transaction.id === id)
    ? transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...change } : transaction
      )
    : transactions;

export const patchCachedTransactions = (
  cached: CachedTransactions | undefined,
  id: string,
  change: Partial<Transaction>
): CachedTransactions | undefined => {
  if (cached?.pages) {
    return {
      ...cached,
      pages: cached.pages.map((page) => ({
        ...page,
        transactions: patchList(page.transactions, id, change),
      })),
    };
  }

  return cached?.transactions
    ? { ...cached, transactions: patchList(cached.transactions, id, change) }
    : cached;
};
