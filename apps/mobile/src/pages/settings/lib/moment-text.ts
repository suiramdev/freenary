import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { momentLabelOf } from "@/shared/lib/moment-label";

const MOMENTS = {
  earlier: m.mobile_devices_moment_earlier,
  today: m.mobile_devices_moment_today,
  yesterday: m.mobile_devices_moment_yesterday,
};

export const momentText = (moment: Temporal.Instant): string => {
  const { date, day, time } = momentLabelOf(moment.toString());

  return MOMENTS[day]({ date, time });
};
