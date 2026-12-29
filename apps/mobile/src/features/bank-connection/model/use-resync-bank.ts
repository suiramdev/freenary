import { useMutation, useQueryClient } from "@tanstack/react-query";

import { syncAccountsToEnd } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import type { BankConnection } from "./use-connections";

export const useResyncBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: Pick<BankConnection, "id" | "institutionName">) =>
      syncAccountsToEnd({ connectionId: id, force: true }),
    mutationKey: orpc.budget.syncAccounts.mutationKey(),
    onError: () => {
      showToast({ text: m.budget_sync_error(), tone: "error" });
    },
    onMutate: () =>
      queryClient.invalidateQueries({
        queryKey: orpc.budget.getSyncStatus.key(),
      }),
    onSuccess: async (sync, { institutionName: institution }) => {
      await invalidateBudgetData();

      if (!sync.success) {
        showToast({
          text: m.budget_sync_connection_error({ institutions: institution }),
          tone: "error",
        });

        return;
      }

      if (!sync.started) {
        showToast({ text: m.bank_sync_already_running(), tone: "info" });

        return;
      }

      const isUnsorted = sync.failures.some(
        (failure) => failure.kind === "categorisation"
      );

      showToast(
        isUnsorted
          ? { text: m.budget_sync_categorisation_error(), tone: "info" }
          : { text: m.bank_sync_success({ institution }), tone: "success" }
      );
    },
  });
};
