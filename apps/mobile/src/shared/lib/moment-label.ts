import { dayDelta, localDayOf } from "@freenary/app-model/calendar-day";
import { instantOf } from "@freenary/app-model/date-boundary";
import type { DateLike } from "@freenary/app-model/date-boundary";
import { Temporal } from "temporal-polyfill";

import { getLocale } from "@/paraglide/runtime.js";

export type MomentDay = "earlier" | "today" | "yesterday";

export interface MomentLabel {
  readonly date: string;
  readonly day: MomentDay;
  readonly time: string;
}

const NAMED_DAYS: readonly MomentDay[] = ["today", "yesterday"];

export const momentLabelOf = (
  moment: DateLike,
  today: Temporal.PlainDate = Temporal.Now.plainDateISO()
): MomentLabel => {
  const instant = instantOf(moment);
  const day = localDayOf(instant);
  const locale = getLocale();
  const dateParts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: day.year === today.year ? undefined : "numeric",
  };

  return {
    date: day.toLocaleString(locale, dateParts),
    day: NAMED_DAYS[dayDelta(day, today)] ?? "earlier",
    time: instant
      .toZonedDateTimeISO(Temporal.Now.timeZoneId())
      .toPlainTime()
      .toLocaleString(locale, { hour: "numeric", minute: "2-digit" }),
  };
};
