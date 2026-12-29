import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import { recurringSummary } from "@freenary/app-model/recurring";
import { useQuery } from "@tanstack/react-query";

import { savingsGoalsQueryOptions } from "@/entities/savings-goal";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useMonthBudget, useRecurring, useToday } from "@/widgets/dashboard";

const NOTIFICATIONS_POLL_MS = 60_000;

const countText = (count: number | undefined): string | undefined =>
  count === undefined || count === 0 ? undefined : count.toString();

export const useMoreValues = () => {
  const today = useToday();
  const { data: budget } = useMonthBudget(today).query;
  const { data: recurring } = useRecurring();
  const { data: goals } = useQuery(savingsGoalsQueryOptions(today));
  const { data: notifications } = useQuery({
    ...orpc.notifications.list.queryOptions({
      refetchInterval: NOTIFICATIONS_POLL_MS,
    }),
    meta: { errorShownInline: true },
  });

  const totals = budget ? budgetTotalsOf(budget.categories) : null;

  const budgetText = () => {
    if (budget === undefined || totals === null) {
      return;
    }

    const left = totals.plannedMinor - totals.spentMinor;
    const amount = formatCurrency(Math.abs(left), budget.currency);

    return left < 0
      ? m.home_budget_over({ amount })
      : m.home_budget_left({ amount });
  };

  const recurringText = () => {
    if (recurring === undefined || recurring.items.length === 0) {
      return;
    }

    return m.mobile_more_a_month({
      amount: formatCurrency(
        recurringSummary(recurring, today).monthlyMinor,
        recurring.currency
      ),
    });
  };

  return {
    budget: budgetText(),
    goals: countText(goals?.goals.length),
    recurring: recurringText(),
    unread: countText(
      notifications?.notifications.filter(({ isRead }) => !isRead).length
    ),
  };
};
