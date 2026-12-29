import { ORPCError } from "@orpc/client";
import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

const REFUSALS = new Map([
  ["CONFLICT", m.manual_transaction_conflict],
  ["PRECONDITION_FAILED", m.manual_transaction_owes_nothing],
]);

const deletionErrorText = (error: Error): string => {
  const refusal =
    error instanceof ORPCError ? REFUSALS.get(error.code) : undefined;

  return (refusal ?? m.manual_transaction_delete_error)();
};

export const useManualDeletion = (
  transactionId: string,
  onDeleted: () => void
) => {
  const remove = useMutation({
    mutationFn: () =>
      client.portfolio.deleteManualTransaction({ transactionId }),
    onError: (error) => {
      showToast({ text: deletionErrorText(error), tone: "error" });
    },
    onSuccess: async () => {
      onDeleted();
      await invalidateBudgetData();
    },
  });

  return {
    askToDelete: () => {
      Alert.alert(
        m.manual_transaction_delete_title(),
        m.manual_transaction_delete_description(),
        [
          { style: "cancel", text: m.budget_category_scope_cancel() },
          {
            onPress: () => remove.mutate(),
            style: "destructive",
            text: m.manual_transaction_delete(),
          },
        ]
      );
    },
    isDeleting: remove.isPending,
  };
};
