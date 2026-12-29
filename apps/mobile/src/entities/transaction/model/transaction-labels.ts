import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

import { isExcluded, originalAmountOf, transactionTitle } from "./transaction";
import type { Transaction } from "./transaction";

export const transactionAmountText = ({
  amount,
  currency,
}: {
  amount: number;
  currency: string;
}): string =>
  `${amount > 0 ? "+" : "−"}${formatCurrency(Math.abs(amount), currency)}`;

export const originalAmountText = (transaction: Transaction): string | null => {
  const original = originalAmountOf(transaction);

  return (
    original &&
    formatCurrency(Math.abs(original.amountMinor), original.currency)
  );
};

export const transactionNote = (transaction: Transaction): string | null => {
  if (!isExcluded(transaction)) {
    return originalAmountText(transaction);
  }

  const reason = transaction.exclusionReason ?? null;

  return reason === null
    ? m.budget_transaction_excluded()
    : m.budget_transaction_excluded_reason({ reason });
};

const withExclusion = (label: string, transaction: Transaction): string => {
  if (!isExcluded(transaction)) {
    return label;
  }

  const reason = transaction.exclusionReason ?? null;

  return reason === null
    ? m.budget_transaction_excluded_label({ label })
    : m.budget_transaction_excluded_reason_label({ label, reason });
};

export const transactionSpokenLabel = (transaction: Transaction): string => {
  const title = transactionTitle(transaction);
  const amount = formatCurrency(
    Math.abs(transaction.amount),
    transaction.currency
  );

  const label =
    transaction.amount > 0
      ? m.budget_transaction_received({ amount, title })
      : m.budget_transaction_paid({ amount, title });

  const original = originalAmountText(transaction);

  return withExclusion(
    original === null
      ? label
      : m.budget_transaction_original({ amount: original, label }),
    transaction
  );
};
