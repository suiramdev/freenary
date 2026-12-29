import type { AppRouter } from "@freenary/api/routers/index";
import {
  MAX_SAVED_FILTERS,
  SAVED_FILTER_LIMIT_ERROR,
} from "@freenary/domain/transaction-filters";
import type { TransactionFilter } from "@freenary/domain/transaction-filters";
import { ORPCError } from "@orpc/client";
import type { InferRouterOutputs } from "@orpc/server";
import { useMutation, useQuery } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export type SavedFilter =
  InferRouterOutputs<AppRouter>["budget"]["listSavedFilters"]["savedFilters"][number];

interface SavedFilterDraft {
  filters: readonly TransactionFilter[];
  name: string;
  search: string;
}

const saveErrorText = (error: Error, name: string): string =>
  error instanceof ORPCError && error.code === SAVED_FILTER_LIMIT_ERROR
    ? m.budget_saved_filter_limit({ count: MAX_SAVED_FILTERS })
    : m.budget_saved_filter_save_error({ name });

const saveDraft = ({ filters, name, search }: SavedFilterDraft) =>
  client.budget.saveFilter({ filters: [...filters], name, search });

const refreshList = () =>
  queryClient.invalidateQueries({
    queryKey: orpc.budget.listSavedFilters.key(),
  });

export const useSavedFilters = () => {
  const list = useQuery({
    ...orpc.budget.listSavedFilters.queryOptions(),
    meta: { errorShownInline: true },
  });

  const save = useMutation({
    mutationFn: saveDraft,
    onError: (error, { name }) => {
      showToast({ text: saveErrorText(error, name), tone: "error" });
    },
    onSettled: refreshList,
    onSuccess: ({ name, replaced }) => {
      showToast({
        text: replaced
          ? m.budget_saved_filter_replaced({ name })
          : m.budget_saved_filter_saved({ name }),
        tone: "success",
      });
    },
  });

  const rename = useMutation({
    mutationFn: async ({
      name,
      saved,
    }: {
      name: string;
      saved: SavedFilter;
    }) => {
      const renamed = await saveDraft({ ...saved, name });

      if (renamed.id !== saved.id) {
        await client.budget.deleteSavedFilter({ id: saved.id });
      }
    },
    onError: (error, { name }) => {
      showToast({ text: saveErrorText(error, name), tone: "error" });
    },
    onSettled: refreshList,
  });

  const remove = useMutation({
    mutationFn: ({ id }: SavedFilter) =>
      client.budget.deleteSavedFilter({ id }),
    onError: (_error, { name }) => {
      showToast({
        text: m.budget_saved_filter_delete_error({ name }),
        tone: "error",
      });
    },
    onSettled: refreshList,
    onSuccess: (_removed, saved) => {
      showToast({
        action: {
          label: m.budget_saved_filter_undo(),
          onPress: () => save.mutate(saved),
        },
        text: m.budget_saved_filter_deleted({ name: saved.name }),
        tone: "success",
      });
    },
  });

  return {
    isError: list.isError,
    isPending: list.isPending,
    remove: remove.mutate,
    rename: rename.mutate,
    save: save.mutate,
    savedFilters: list.data?.savedFilters ?? [],
  };
};
