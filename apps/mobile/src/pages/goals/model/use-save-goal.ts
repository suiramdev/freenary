import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import type { SavingsGoal } from "@/entities/savings-goal";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { goalInputOf } from "./goal-draft";
import type { GoalDraft } from "./goal-draft";

const invalidateGoals = () =>
  queryClient.invalidateQueries({ queryKey: orpc.savingsGoals.key() });

export const useSaveGoal = ({
  currency,
  edited,
}: {
  currency: string;
  edited: SavingsGoal | null;
}) => {
  const router = useRouter();

  const save = useMutation({
    mutationFn: async (draft: GoalDraft) => {
      const input = goalInputOf(draft, currency);

      await (edited
        ? client.savingsGoals.update({ ...input, id: edited.id })
        : client.savingsGoals.create(input));
    },
    onError: () => {
      showToast({ text: m.goals_save_error(), tone: "error" });
    },
    onSuccess: () => {
      void invalidateGoals();
      showToast({
        text: edited ? m.goals_update_success() : m.goals_create_success(),
        tone: "success",
      });

      router.back();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => client.savingsGoals.delete({ id }),
    onError: () => {
      showToast({ text: m.goals_delete_error(), tone: "error" });
    },
    onSuccess: () => {
      void invalidateGoals();
      showToast({ text: m.goals_delete_success(), tone: "success" });
      router.back();
    },
  });

  return {
    isBusy: save.isPending || remove.isPending,
    remove: remove.mutate,
    save: save.mutate,
  };
};
