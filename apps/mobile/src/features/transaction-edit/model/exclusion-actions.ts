import type { ExclusionScope } from "@freenary/domain/exclusion-scope";
import { INTERNAL_TRANSFER_CATEGORY } from "@freenary/domain/taxonomy";

import type { Transaction } from "@/entities/transaction";

export type ChosenExclusionScope = Exclude<ExclusionScope, "account">;

export interface ExclusionChoice {
  isExcluded: boolean;
  isOffered: boolean;
}

export const exclusionChoicesOf = ({
  category,
  exclusion,
  hasMerchant,
}: Pick<Transaction, "category" | "exclusion" | "hasMerchant">): Record<
  ChosenExclusionScope,
  ExclusionChoice
> => {
  const excludedBy = exclusion ?? null;
  const isTransfer = category === INTERNAL_TRANSFER_CATEGORY;

  return {
    merchant: {
      isExcluded: excludedBy === "MERCHANT",
      isOffered:
        excludedBy === "MERCHANT" ||
        (hasMerchant === true && !isTransfer && excludedBy !== "ACCOUNT"),
    },
    transaction: {
      isExcluded: excludedBy !== null,
      isOffered:
        !isTransfer && excludedBy !== "ACCOUNT" && excludedBy !== "MERCHANT",
    },
  };
};
