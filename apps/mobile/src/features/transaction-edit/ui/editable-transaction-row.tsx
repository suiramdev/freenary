import { useRouter } from "expo-router";

import { TransactionRow, transactionTitle } from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import type { MenuAction } from "@/shared/ui";

import { exclusionChoicesOf } from "../model/exclusion-actions";
import { useExclusionChange } from "../model/use-exclusion-change";

const useExclusionActions = (transaction: Transaction): MenuAction[] => {
  const change = useExclusionChange(transaction);
  const choices = exclusionChoicesOf(transaction);

  if (choices.transaction.isOffered) {
    const { isExcluded } = choices.transaction;

    return [
      {
        icon: isExcluded ? "eye" : "eye-off",
        label: isExcluded
          ? m.mobile_transaction_include()
          : m.budget_detail_exclude_label(),
        onPress: () =>
          change.mutate({
            isAnnounced: true,
            isExcluded: !isExcluded,
            scope: "transaction",
          }),
      },
    ];
  }

  return choices.merchant.isExcluded
    ? [
        {
          icon: "eye",
          label: m.budget_detail_include_merchant(),
          onPress: () =>
            change.mutate({
              isAnnounced: true,
              isExcluded: false,
              scope: "merchant",
            }),
        },
      ]
    : [];
};

export const EditableTransactionRow = ({
  meta,
  onShowMerchant,
  transaction,
}: {
  meta?: string;
  onShowMerchant: (merchant: string) => void;
  transaction: Transaction;
}) => {
  const router = useRouter();
  const exclusionActions = useExclusionActions(transaction);
  const merchant =
    transaction.counterpartyName ?? transaction.normalisedDescriptor;

  const actions: MenuAction[] = [
    {
      icon: "receipt",
      label: m.mobile_transaction_change_category(),
      onPress: () =>
        router.push({
          params: { transactionId: transaction.id },
          pathname: "/transaction-category",
        }),
    },
    ...exclusionActions,
  ];

  if (merchant) {
    actions.push({
      icon: "search",
      label: m.mobile_transaction_show_all({
        merchant: transactionTitle(transaction),
      }),
      onPress: () => onShowMerchant(merchant),
    });
  }

  return (
    <TransactionRow
      actions={actions}
      meta={meta}
      onPress={() =>
        router.push({
          params: { id: transaction.id },
          pathname: "/transaction/[id]",
        })
      }
      transaction={transaction}
    />
  );
};
