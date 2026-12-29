import { m } from "@/paraglide/messages.js";
import { momentLabelOf } from "@/shared/lib/moment-label";

const SYNCED = {
  earlier: m.mobile_wealth_synced_earlier,
  today: m.mobile_wealth_synced_today,
  yesterday: m.mobile_wealth_synced_yesterday,
};

export const syncedLabel = (
  syncedAt: Parameters<typeof momentLabelOf>[0] | null
): string => {
  if (syncedAt === null) {
    return m.mobile_wealth_never_synced();
  }

  const { date, day, time } = momentLabelOf(syncedAt);

  return SYNCED[day]({ date, time });
};
