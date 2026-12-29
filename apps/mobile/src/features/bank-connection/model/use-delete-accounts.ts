import { useMutation } from "@tanstack/react-query";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export const useDeleteAccounts = ({
  onDeleted,
}: { onDeleted?: () => void } = {}) =>
  useMutation({
    mutationFn: (accountIds: readonly string[]) =>
      client.bankConnection.deleteAccounts({ accountIds: [...accountIds] }),
    onError: () => {
      showToast({ text: m.bank_account_delete_error(), tone: "error" });
    },
    onSuccess: async ({ accountsRemoved }) => {
      await invalidateBudgetData();
      onDeleted?.();
      showToast({
        text: m.bank_account_delete_success({ count: accountsRemoved }),
        tone: "success",
      });
    },
  });
