import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";

export const dayLabel = (
  day: Temporal.PlainDate,
  today: Temporal.PlainDate
): string => {
  if (day.equals(today)) {
    return m.budget_group_today();
  }

  if (day.equals(today.subtract({ days: 1 }))) {
    return m.budget_group_yesterday();
  }

  return day.toLocaleString(getLocale(), {
    day: "numeric",
    month: "long",
    weekday: "long",
    year: day.year === today.year ? undefined : "numeric",
  });
};
