import { localDayOfDate } from "@freenary/app-model/date-boundary";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { momentLabelOf } from "@/shared/lib/moment-label";

export const notificationTime = (
  createdAt: string,
  today: Temporal.PlainDate
): string => {
  const { day, time } = momentLabelOf(createdAt, today);

  if (day === "today") {
    return m.mobile_notifications_today({ time });
  }

  if (day === "yesterday") {
    return m.budget_group_yesterday();
  }

  const date = localDayOfDate(createdAt);

  return date.toLocaleString(getLocale(), {
    day: "numeric",
    month: "long",
    weekday: "short",
    year: date.year === today.year ? undefined : "numeric",
  });
};
