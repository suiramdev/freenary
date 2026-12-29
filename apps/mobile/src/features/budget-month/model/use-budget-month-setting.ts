import type { BudgetMonthSetting } from "@freenary/domain/budget-month";
import { useMutation, useQuery } from "@tanstack/react-query";

import { budgetMonthQueryOptions } from "@/entities/budget";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export const useBudgetMonthSetting = () => {
  const query = useQuery(budgetMonthQueryOptions());

  const saving = useMutation({
    mutationFn: (setting: BudgetMonthSetting) =>
      client.settings.saveBudgetMonth(setting),
    onError: () => {
      showToast({ text: m.settings_budget_month_save_error(), tone: "error" });
    },
    onSuccess: async (saved) => {
      queryClient.setQueryData(budgetMonthQueryOptions().queryKey, saved);
      showToast({ text: m.settings_budget_month_saved(), tone: "success" });
      await invalidateBudgetData();
    },
  });

  return {
    isSaving: saving.isPending,
    query,
    save: saving.mutate,
    saveAsync: saving.mutateAsync,
    setting: saving.isPending ? saving.variables : query.data,
  };
};
