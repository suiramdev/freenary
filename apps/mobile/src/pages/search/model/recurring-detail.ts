import { usableCadenceDays } from "@freenary/app-model/upcoming-payments";
import type { RecurringItem } from "@freenary/app-model/upcoming-payments";

import { m } from "@/paraglide/messages.js";

const DAYS_PER_MONTH = 365.25 / 12;
const FREQUENT_FROM = 2;

const FREQUENCIES = {
  annual: m.budget_recurrence_frequency_annual,
  irregular: m.budget_recurrence_frequency_irregular,
  monthly: m.budget_recurrence_frequency_monthly,
  quarterly: m.budget_recurrence_frequency_quarterly,
  weekly: m.budget_recurrence_frequency_weekly,
} satisfies Record<RecurringItem["frequency"], () => string>;

export const recurringDetail = (payment: RecurringItem): string => {
  const cadenceDays = usableCadenceDays(payment);
  const timesAMonth =
    cadenceDays > 0 ? Math.round(DAYS_PER_MONTH / cadenceDays) : 0;

  return payment.kind === "behavioral" && timesAMonth >= FREQUENT_FROM
    ? m.mobile_search_times_a_month({ count: timesAMonth })
    : FREQUENCIES[payment.frequency]();
};
