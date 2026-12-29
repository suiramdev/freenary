import { useMutation } from "@tanstack/react-query";

import type { PortfolioAccount } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

interface AccountExclusionChange {
  isExcluded: boolean;
  reason?: string | null;
}

export const useAccountExclusion = (account: PortfolioAccount) => {
  const change = useMutation({
    mutationFn: ({ isExcluded, reason }: AccountExclusionChange) =>
      client.budget.excludeAccount({
        accountId: account.id,
        excluded: isExcluded,
        reason,
      }),
    onError: () => {
      showToast({
        text: m.bank_account_exclusion_update_error(),
        tone: "error",
      });
    },
    onSettled: () => invalidateBudgetData(),
  });

  const pending = change.isPending ? change.variables : undefined;

  return {
    change: change.mutate,
    isExcluded: pending ? pending.isExcluded : account.excluded,
    isPending: change.isPending,
    reason:
      pending?.reason === undefined ? account.exclusionReason : pending.reason,
  };
};
