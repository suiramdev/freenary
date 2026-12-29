import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { syncAccountsToEnd } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

interface SyncVariables {
  force?: boolean;
}

type SyncOutcome = Awaited<ReturnType<typeof syncAccountsToEnd>>;

const failedInstitutions = ({ failures }: SyncOutcome): string =>
  new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(
    failures.flatMap((failure) =>
      failure.kind === "connection-sync" ? [failure.institutionName] : []
    )
  );

const announce = (
  sync: SyncOutcome,
  { force = false }: SyncVariables,
  onRetry: () => void
): void => {
  if (!sync.success) {
    showToast({
      action: { label: m.budget_sync_retry(), onPress: onRetry },
      text: m.budget_sync_connection_error({
        institutions: failedInstitutions(sync),
      }),
      tone: "error",
    });

    return;
  }

  if (sync.failures.some((failure) => failure.kind === "categorisation")) {
    showToast({ text: m.budget_sync_categorisation_error(), tone: "info" });

    return;
  }

  if (force && sync.started) {
    showToast({
      text:
        sync.categorised > 0
          ? m.budget_sync_success_categorised({ count: sync.categorised })
          : m.budget_sync_success(),
      tone: "success",
    });
  }
};

export const useSyncAccounts = () => {
  const queryClient = useQueryClient();

  const syncMutation = useMutation({
    mutationFn: (variables: SyncVariables = {}) => syncAccountsToEnd(variables),
    mutationKey: orpc.budget.syncAccounts.mutationKey(),
    onError: (_error, variables) => {
      showToast({
        action: {
          label: m.budget_sync_retry(),
          onPress: () => syncMutation.mutate(variables),
        },
        text: m.budget_sync_error(),
        tone: "error",
      });
    },
    onMutate: () =>
      queryClient.invalidateQueries({
        queryKey: orpc.budget.getSyncStatus.key(),
      }),
    onSuccess: async (sync, variables) => {
      await invalidateBudgetData();
      announce(sync, variables ?? {}, () => syncMutation.mutate(variables));
    },
  });

  const syncRequests = useIsMutating({
    mutationKey: orpc.budget.syncAccounts.mutationKey(),
  });

  const recategoriseRequests = useIsMutating({
    mutationKey: orpc.budget.recategorise.mutationKey(),
  });

  const isRequestInFlight = syncRequests + recategoriseRequests > 0;

  const { data: progress } = useQuery({
    ...orpc.budget.getSyncStatus.queryOptions(),
    enabled: false,
    meta: { keepOffline: false },
  });

  return {
    isRequestInFlight,
    isSyncing: isRequestInFlight || (progress ?? null) !== null,
    sync: syncMutation.mutate,
  };
};
