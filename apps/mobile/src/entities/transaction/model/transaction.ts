import type { Transaction as SharedTransaction } from "@freenary/app-model/transaction";

export interface Transaction extends SharedTransaction {
  accountId: string;
}

export {
  countsInListTotals,
  exchangeRateOf,
  isExcluded,
  originalAmountOf,
  transactionTitle,
} from "@freenary/app-model/transaction";
export type { OriginalAmount } from "@freenary/app-model/transaction";
