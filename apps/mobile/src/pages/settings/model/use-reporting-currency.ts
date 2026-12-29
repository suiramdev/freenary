import { ORPCError } from "@orpc/client";
import { useMutation, useQuery } from "@tanstack/react-query";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export const useReportingCurrency = () => {
  const options = orpc.settings.getReportingCurrency.queryOptions();
  const { data: reporting } = useQuery(options);
  const saving = useMutation({
    mutationFn: (currency: string | null) =>
      client.settings.saveReportingCurrency({ currency }),
    onError: (failure) => {
      showToast({
        text:
          failure instanceof ORPCError && failure.code === "BAD_REQUEST"
            ? m.settings_reporting_currency_no_rate_error()
            : m.settings_reporting_currency_save_error(),
        tone: "error",
      });
    },
    onSuccess: async (saved) => {
      queryClient.setQueryData(options.queryKey, saved);
      showToast({
        text: m.settings_reporting_currency_saved(),
        tone: "success",
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orpc.settings.key() }),
        invalidateBudgetData(),
      ]);
    },
  });

  return {
    choice: saving.isPending ? saving.variables : (reporting?.setting ?? null),
    isSaving: saving.isPending,
    reporting,
    save: saving.mutate,
  };
};
