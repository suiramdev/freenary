import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";

import {
  categoryEntryLabel,
  categoryLabel,
  useCategoryLabel,
} from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { categoryIdOf } from "../lib/custom-categories";
import type { CustomCategory } from "../lib/custom-categories";

export const refreshCategories = (): Promise<void> =>
  queryClient.invalidateQueries({
    queryKey: orpc.settings.listCategories.key(),
  });

export const useCategoryActions = () => {
  const labelOf = useCategoryLabel();
  const moving = useMutation({
    mutationFn: (move: { direction: "down" | "up"; id: string }) =>
      client.settings.moveCustomCategory(move),
    onError: () => {
      showToast({ text: m.settings_category_move_error(), tone: "error" });
    },
    onSuccess: refreshCategories,
  });

  const deleting = useMutation({
    mutationFn: (id: string) => client.settings.deleteCustomCategory({ id }),
    onError: () => {
      showToast({ text: m.settings_category_delete_error(), tone: "error" });
    },
    onSuccess: async ({ fallbackSlug, reassignedLines }) => {
      await Promise.all([
        refreshCategories(),
        queryClient.invalidateQueries({
          queryKey: orpc.settings.getBudgetProfile.key(),
        }),
      ]);

      showToast({
        text:
          reassignedLines === 0
            ? m.settings_category_delete_success()
            : m.settings_category_delete_success_reassign({
                count: reassignedLines,
                fallback: categoryLabel(fallbackSlug),
              }),
        tone: "success",
      });
    },
  });

  const askToDelete = ({
    budgetLineCount,
    entry,
    fallbackKey,
    subcategoryCount,
  }: CustomCategory) => {
    const label = categoryEntryLabel(entry);
    const lines =
      budgetLineCount > 0
        ? m.settings_category_delete_reassign({
            count: budgetLineCount,
            fallback: labelOf(fallbackKey),
          })
        : m.settings_category_delete_unused({ label });

    const children =
      subcategoryCount > 0
        ? [
            m.settings_category_delete_subcategories({
              count: subcategoryCount,
            }),
          ]
        : [];

    Alert.alert(
      m.settings_category_delete_title({ label }),
      [lines, ...children].join("\n\n"),
      [
        { style: "cancel", text: m.settings_cancel() },
        {
          onPress: () => deleting.mutate(categoryIdOf(entry)),
          style: "destructive",
          text: m.settings_category_delete_confirm(),
        },
      ]
    );
  };

  return {
    askToDelete,
    isBusy: moving.isPending || deleting.isPending,
    move: ({ entry }: CustomCategory, direction: "down" | "up") =>
      moving.mutate({ direction, id: categoryIdOf(entry) }),
  };
};
