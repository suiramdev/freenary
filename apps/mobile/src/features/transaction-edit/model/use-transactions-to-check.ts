import { useMutation, useQuery } from "@tanstack/react-query";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

type ToCheckList = Awaited<
  ReturnType<typeof client.notifications.transactionsToCheck>
>;

export type TransactionToCheck = ToCheckList["transactions"][number];

export const useTransactionsToCheck = () => {
  const options = orpc.notifications.transactionsToCheck.queryOptions({
    meta: { errorShownInline: true },
    refetchOnMount: "always",
  });

  const list = useQuery(options);

  const confirm = useMutation({
    mutationFn: ({ category, id }: TransactionToCheck) =>
      client.budget.updateTransactionCategory({
        applyToMerchant: true,
        category,
        transactionId: id,
      }),
    onError: () => {
      showToast({ text: m.budget_category_update_error(), tone: "error" });
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: options.queryKey });
      queryClient.setQueryData<ToCheckList>(
        options.queryKey,
        (current) =>
          current && {
            transactions: current.transactions.filter(
              (transaction) => transaction.id !== id
            ),
          }
      );
    },
    onSettled: invalidateBudgetData,
  });

  const clear = useMutation({
    mutationFn: () => client.notifications.clearTransactionsToCheck(),
    onError: () => {
      showToast({ text: m.to_check_clear_error(), tone: "error" });
    },
    onSettled: invalidateBudgetData,
  });

  return {
    clear: clear.mutate,
    confirm: confirm.mutate,
    isClearing: clear.isPending,
    list,
    transactions: list.data?.transactions ?? [],
  };
};
