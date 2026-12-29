import { EXCLUSION_OF_SCOPE } from "@freenary/domain/exclusion-scope";
import { useMutation } from "@tanstack/react-query";

import {
  invalidateBudgetData,
  patchTransaction,
  TRANSACTIONS_QUERY_KEY,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import type { ChosenExclusionScope } from "./exclusion-actions";

interface ExclusionChange {
  isAnnounced?: boolean;
  isExcluded: boolean;
  reason?: string | null;
  scope: ChosenExclusionScope;
}

const nextExclusion = (
  transaction: Transaction,
  { isExcluded, scope }: ExclusionChange
) => {
  const current = transaction.exclusion ?? null;

  if (isExcluded) {
    return current ?? EXCLUSION_OF_SCOPE[scope];
  }

  return current === EXCLUSION_OF_SCOPE[scope] ? null : current;
};

export const useExclusionChange = (transaction: Transaction) => {
  const previous = {
    exclusion: transaction.exclusion ?? null,
    exclusionReason: transaction.exclusionReason ?? null,
  };

  const change = useMutation({
    mutationFn: ({ isExcluded, reason, scope }: ExclusionChange) => {
      const input = {
        excluded: isExcluded,
        reason,
        transactionId: transaction.id,
      };

      return scope === "merchant"
        ? client.budget.excludeMerchant(input)
        : client.budget.excludeTransaction(input);
    },
    onError: () => {
      patchTransaction(transaction.id, previous);
      showToast({ text: m.budget_exclusion_update_error(), tone: "error" });
    },
    onMutate: async (choice) => {
      await queryClient.cancelQueries({ queryKey: TRANSACTIONS_QUERY_KEY });

      const exclusion = nextExclusion(transaction, choice);

      patchTransaction(transaction.id, {
        exclusion,
        exclusionReason:
          exclusion === null
            ? null
            : (choice.reason ?? previous.exclusionReason),
      });
    },
    onSettled: invalidateBudgetData,
    onSuccess: (
      { exclusion, exclusionReason },
      { isAnnounced, isExcluded }
    ) => {
      patchTransaction(transaction.id, { exclusion, exclusionReason });

      if (isAnnounced === true) {
        showToast({
          text: isExcluded
            ? m.mobile_transaction_excluded_toast()
            : m.mobile_transaction_included_toast(),
          tone: "success",
        });
      }
    },
  });

  return change;
};
