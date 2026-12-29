import type { NotificationEntry } from "@freenary/app-model/notification-groups";

import { categoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

interface NotificationText {
  body: (notification: NotificationEntry) => string;
  bundle: (count: number) => string;
  title: (notification: NotificationEntry) => string;
}

type BudgetLeft = NonNullable<NotificationEntry["payment"]>["budgets"][number];

type Total = Pick<
  NonNullable<NotificationEntry["payment"]>,
  "amount" | "currency"
>;

const MAX_BUDGET_LINES = 3;

const amountOf = (total: Total | null): string | null =>
  total === null || total.amount === null || total.currency === null
    ? null
    : formatCurrency(total.amount, total.currency);

const budgetLeftText = ({ category, currency, leftMinor }: BudgetLeft) => {
  const amount = formatCurrency(Math.abs(leftMinor), currency);

  if (category === null) {
    return leftMinor < 0
      ? m.notifications_payment_month_over({ amount })
      : m.notifications_payment_month_left({ amount });
  }

  const line = categoryLabel(category);

  return leftMinor < 0
    ? m.notifications_payment_line_over({ amount, line })
    : m.notifications_payment_line_left({ amount, line });
};

const paymentBody = ({ payment }: NotificationEntry): string => {
  const budgets = payment?.budgets ?? [];

  if (budgets.length === 0) {
    return m.notifications_payment_no_budget();
  }

  const lines = budgets
    .slice(0, MAX_BUDGET_LINES)
    .map(budgetLeftText)
    .join(" · ");

  return budgets.length > MAX_BUDGET_LINES
    ? m.notifications_payment_more_lines({
        count: budgets.length - MAX_BUDGET_LINES,
        lines,
      })
    : lines;
};

const paymentTitle = ({ count, payment }: NotificationEntry): string => {
  const amount = amountOf(payment);

  if (count === 1) {
    return m.notifications_payment_title({
      amount: amount ?? "",
      merchant: payment?.merchant ?? "",
    });
  }

  return amount === null
    ? m.notifications_payment_many_title_currencies({ count })
    : m.notifications_payment_many_title({ amount, count });
};

const incomeBody = ({ count, income }: NotificationEntry): string => {
  if (count === 1) {
    return m.notifications_income_body({ account: income?.accountName ?? "" });
  }

  const amount = amountOf(income);

  return amount === null
    ? m.notifications_income_many_body_currencies()
    : m.notifications_income_many_body({ amount });
};

export const NOTIFICATION_TEXT = {
  income_received: {
    body: incomeBody,
    bundle: (count) => m.notifications_income_bundle({ count }),
    title: ({ count, income }) =>
      count === 1
        ? m.notifications_income_title({
            amount: amountOf(income) ?? "",
            payer: income?.payer ?? "",
          })
        : m.notifications_income_many_title({ count }),
  },
  payment_made: {
    body: paymentBody,
    bundle: (count) => m.notifications_payment_bundle({ count }),
    title: paymentTitle,
  },
  transactions_to_check: {
    body: () => m.notifications_to_check_body(),
    bundle: (count) => m.notifications_to_check_bundle({ count }),
    title: ({ count }) => m.notifications_to_check_title({ count }),
  },
} as const satisfies Record<NotificationEntry["type"], NotificationText>;
