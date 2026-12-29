import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";

import { awaitSyncOutcome } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { useSyncAccounts } from "@/features/account-sync";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

const recategoriseToEnd = async () => {
  const { startedAt } = await client.budget.recategorise();

  return startedAt === null ? null : awaitSyncOutcome(startedAt);
};

export const useRecategorise = () => {
  const { isSyncing } = useSyncAccounts();
  const recategorising = useMutation({
    mutationFn: recategoriseToEnd,
    mutationKey: orpc.budget.recategorise.mutationKey(),
    onError: () => {
      showToast({ text: m.recategorise_error(), tone: "error" });
    },
    onMutate: () =>
      queryClient.invalidateQueries({
        queryKey: orpc.budget.getSyncStatus.key(),
      }),
    onSuccess: async (run) => {
      await invalidateBudgetData();

      if (run === null) {
        showToast({ text: m.recategorise_sync_running(), tone: "info" });

        return;
      }

      if (run.failures.some(({ kind }) => kind === "categorisation")) {
        showToast({ text: m.recategorise_error(), tone: "error" });

        return;
      }

      showToast({
        text:
          run.categorised > 0
            ? m.recategorise_success({ count: run.categorised })
            : m.recategorise_finished(),
        tone: "success",
      });
    },
  });

  return {
    askToRecategorise: () => {
      Alert.alert(
        m.settings_recategorise_confirm_title(),
        m.settings_recategorise_confirm_description(),
        [
          { style: "cancel", text: m.settings_cancel() },
          {
            isPreferred: true,
            onPress: () => recategorising.mutate(),
            text: m.settings_recategorise_action(),
          },
        ]
      );
    },
    isBusy: recategorising.isPending || isSyncing,
  };
};
