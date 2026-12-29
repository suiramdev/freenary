import { minorAmountOf } from "@freenary/app-model/amount-input";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { useCategories } from "@/entities/category";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { formatAmountInput } from "@/shared/lib/format-currency";
import { showToast } from "@/shared/lib/toast";

import {
  draftLinesOf,
  lineKindOf,
  lineProblemOf,
  totalMinorOf,
} from "../lib/budget-lines";
import type { BudgetLineDraft } from "../lib/budget-lines";

const FALLBACK_CURRENCY = "EUR";

export const useBudgetProfileEditor = () => {
  const query = useQuery({
    ...orpc.settings.getBudgetProfile.queryOptions(),
    meta: { errorShownInline: true },
  });

  const categories = useCategories();
  const [edited, setEdited] = useState<readonly BudgetLineDraft[] | null>(null);
  const currency = query.data?.currency ?? FALLBACK_CURRENCY;
  const saved = query.data ? draftLinesOf(query.data, formatAmountInput) : [];
  const lines = edited ?? saved;

  const saving = useMutation({
    mutationFn: () =>
      client.settings.saveBudgetProfile({
        lines: lines.map(({ amountInput, categoryKey, label }) => ({
          amount: minorAmountOf(amountInput, currency),
          categoryKey,
          label: label.trim(),
        })),
      }),
    onError: () => {
      showToast({ text: m.settings_budgeting_save_error(), tone: "error" });
    },
    onSuccess: async () => {
      showToast({ text: m.settings_budgeting_save_success(), tone: "success" });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: orpc.settings.getBudgetProfile.key(),
        }),
        queryClient.invalidateQueries({
          queryKey: orpc.settings.listCategories.key(),
        }),
        invalidateBudgetData(),
      ]);
    },
  });

  return {
    addLine: (categoryKey: string) =>
      setEdited([
        ...lines,
        {
          amountInput: "",
          categoryKey,
          id: `new:${categoryKey}`,
          label: "",
        },
      ]),
    changeAmount: (id: string, amountInput: string) =>
      setEdited(
        lines.map((line) => (line.id === id ? { ...line, amountInput } : line))
      ),
    currency,
    hasProblems: lines.some((line) => lineProblemOf(line, currency) !== null),
    isDirty: JSON.stringify(lines) !== JSON.stringify(saved),
    isSaving: saving.isPending,
    lines,
    plannedMinor: totalMinorOf(
      lines.filter(
        ({ categoryKey }) => lineKindOf(categoryKey, categories) === "OUTGOING"
      ),
      currency
    ),
    query,
    removeLine: (id: string) =>
      setEdited(lines.filter((line) => line.id !== id)),
    save: saving.mutate,
    saveAsync: saving.mutateAsync,
  };
};

export type BudgetProfileEditor = ReturnType<typeof useBudgetProfileEditor>;
