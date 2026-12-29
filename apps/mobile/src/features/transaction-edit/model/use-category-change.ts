import type { SpendingCategory } from "@freenary/domain/taxonomy";
import { useMutation } from "@tanstack/react-query";

import { categoryLabel } from "@/entities/category";
import {
  invalidateBudgetData,
  patchTransaction,
  TRANSACTIONS_QUERY_KEY,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

export type CategorisedTransaction = Pick<
  Transaction,
  "category" | "derivedCategory" | "id"
>;

interface CategoryChange {
  applyToMerchant: boolean;
  category: SpendingCategory | null;
  isUndo?: boolean;
  transaction: CategorisedTransaction;
}

const undoOf = ({
  applyToMerchant,
  transaction,
}: CategoryChange): CategoryChange => ({
  applyToMerchant,
  category:
    transaction.category === transaction.derivedCategory
      ? null
      : transaction.category,
  isUndo: true,
  transaction,
});

export const useCategoryChange = () => {
  const change = useMutation({
    mutationFn: ({ applyToMerchant, category, transaction }: CategoryChange) =>
      client.budget.updateTransactionCategory({
        applyToMerchant,
        category,
        transactionId: transaction.id,
      }),
    onError: (_error, { transaction }) => {
      patchTransaction(transaction.id, { category: transaction.category });
      showToast({ text: m.budget_category_update_error(), tone: "error" });
    },
    onMutate: async ({ category, transaction }) => {
      await queryClient.cancelQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
      patchTransaction(transaction.id, {
        category: category ?? transaction.derivedCategory,
      });
    },
    onSettled: invalidateBudgetData,
    onSuccess: ({ category }, variables) => {
      if (variables.isUndo === true) {
        return;
      }

      showToast({
        action: {
          label: m.mobile_transaction_category_undo(),
          onPress: () => change.mutate(undoOf(variables)),
        },
        text: m.mobile_transaction_category_changed({
          category: categoryLabel(category),
        }),
        tone: "success",
      });
    },
  });

  return change;
};
