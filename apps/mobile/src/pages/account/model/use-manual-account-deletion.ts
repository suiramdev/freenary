import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export const useManualAccountDeletion = (
  { accountId, name }: { accountId: string; name: string },
  onDeleted: () => void
) => {
  const remove = useMutation({
    mutationFn: () => client.portfolio.deleteManualAccount({ accountId }),
    onError: () => {
      showToast({ text: m.manual_account_delete_error(), tone: "error" });
    },
    onSuccess: async () => {
      onDeleted();
      await invalidateBudgetData();
    },
  });

  return {
    askToDelete: () => {
      Alert.alert(
        m.manual_account_delete_title({ name }),
        m.manual_account_delete_description(),
        [
          { style: "cancel", text: m.bank_account_delete_cancel() },
          {
            onPress: () => remove.mutate(),
            style: "destructive",
            text: m.manual_account_delete(),
          },
        ]
      );
    },
    isDeleting: remove.isPending,
  };
};
