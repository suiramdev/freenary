import { useMutation } from "@tanstack/react-query";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export const useDisconnectBank = ({
  onDisconnected,
}: { onDisconnected?: () => void } = {}) =>
  useMutation({
    mutationFn: (connectionId: string) =>
      client.bankConnection.disconnect({ connectionId }),
    onError: () => {
      showToast({ text: m.bank_disconnect_error(), tone: "error" });
    },
    onSuccess: async ({
      accountsRemoved,
      institutionName: institution,
      revocationRequested,
    }) => {
      onDisconnected?.();
      await invalidateBudgetData();

      if (!revocationRequested) {
        showToast({
          text: m.bank_disconnect_revoke_warning({ institution }),
          tone: "info",
        });

        return;
      }

      showToast({
        text:
          accountsRemoved === 0
            ? m.bank_disconnect_success({ institution })
            : m.bank_disconnect_success_accounts({
                count: accountsRemoved,
                institution,
              }),
        tone: "success",
      });
    },
  });
