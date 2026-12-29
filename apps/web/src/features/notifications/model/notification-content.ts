import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import {
  CoinsIcon,
  CreditCardIcon,
  QuestionMarkIcon,
} from "kubai-icons-react/line";
import type { KubaiIconComponent } from "kubai-icons-react/line";

import { categoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

interface NotificationContent {
  body: (notification: NotificationEntry) => string;
  bundle: (count: number) => string;
  icon: KubaiIconComponent;
  toneClassName: string;
  title: (notification: NotificationEntry) => string;
}

const AMBER_TONE = "bg-warning/20 text-amber-700 dark:text-warning";
const GREEN_TONE = "bg-success/20 text-success";
const NEUTRAL_TONE = "bg-muted text-foreground";
const MAX_BUDGET_LINES = 3;

type BudgetLeft = NonNullable<NotificationEntry["payment"]>["budgets"][number];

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

const paymentAmount = ({ payment }: NotificationEntry): string | null =>
  payment?.amount === null ||
  payment?.amount === undefined ||
  payment.currency === null
    ? null
    : formatCurrency(payment.amount, payment.currency);

const paymentBody = ({ payment }: NotificationEntry): string => {
  const budgets = payment?.budgets ?? [];

  if (budgets.length === 0) {
    return m.notifications_payment_no_budget();
  }

  const shown = budgets.slice(0, MAX_BUDGET_LINES).map(budgetLeftText);

  return budgets.length > MAX_BUDGET_LINES
    ? m.notifications_payment_more_lines({
        count: budgets.length - MAX_BUDGET_LINES,
        lines: shown.join(" · "),
      })
    : shown.join(" · ");
};

const paymentTitle = (notification: NotificationEntry): string => {
  const amount = paymentAmount(notification) ?? "";

  if (notification.count === 1) {
    return m.notifications_payment_title({
      amount,
      merchant: notification.payment?.merchant ?? "",
    });
  }

  return amount === ""
    ? m.notifications_payment_many_title_currencies({
        count: notification.count,
      })
    : m.notifications_payment_many_title({ amount, count: notification.count });
};

const incomeAmount = ({ income }: NotificationEntry): string | null =>
  income?.amount === null ||
  income?.amount === undefined ||
  income.currency === null
    ? null
    : formatCurrency(income.amount, income.currency);

export const NOTIFICATION_CONTENT = {
  income_received: {
    body: (notification) => {
      const amount = incomeAmount(notification);

      if (notification.count === 1) {
        return m.notifications_income_body({
          account: notification.income?.accountName ?? "",
        });
      }

      return amount === null
        ? m.notifications_income_many_body_currencies()
        : m.notifications_income_many_body({ amount });
    },
    bundle: (count) => m.notifications_income_bundle({ count }),
    icon: CoinsIcon,
    title: (notification) =>
      notification.count === 1
        ? m.notifications_income_title({
            amount: incomeAmount(notification) ?? "",
            payer: notification.income?.payer ?? "",
          })
        : m.notifications_income_many_title({ count: notification.count }),
    toneClassName: GREEN_TONE,
  },
  payment_made: {
    body: paymentBody,
    bundle: (count) => m.notifications_payment_bundle({ count }),
    icon: CreditCardIcon,
    title: paymentTitle,
    toneClassName: NEUTRAL_TONE,
  },
  transactions_to_check: {
    body: () => m.notifications_to_check_body(),
    bundle: (count) => m.notifications_to_check_bundle({ count }),
    icon: QuestionMarkIcon,
    title: ({ count }) => m.notifications_to_check_title({ count }),
    toneClassName: AMBER_TONE,
  },
} as const satisfies Record<NotificationEntry["type"], NotificationContent>;

export const contentOf = (notification: NotificationEntry) =>
  NOTIFICATION_CONTENT[notification.type];
