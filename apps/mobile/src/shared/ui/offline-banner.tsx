import type { ReactNode } from "react";
import { useState } from "react";

import { m } from "@/paraglide/messages.js";
import { queryClient, useIsServerReachable } from "@/shared/api";
import { momentLabelOf } from "@/shared/lib/moment-label";

import { Banner } from "./banner";

const LOADED_TEXT = {
  earlier: m.mobile_offline_loaded_earlier,
  today: m.mobile_offline_loaded_today,
  yesterday: m.mobile_offline_loaded_yesterday,
};

const loadedText = (loadedAt: number): string => {
  const { date, day, time } = momentLabelOf(new Date(loadedAt));

  return LOADED_TEXT[day]({ date, time });
};

export const OfflineBanner = ({
  loadedAt,
}: {
  loadedAt: number;
}): ReactNode => {
  const isReachable = useIsServerReachable();
  const [isRetrying, setIsRetrying] = useState(false);

  if (isReachable) {
    return null;
  }

  const handleRetry = async () => {
    setIsRetrying(true);
    await queryClient.refetchQueries({ type: "active" });
    setIsRetrying(false);
  };

  return (
    <Banner
      action={{
        label: m.mobile_offline_retry(),
        loading: isRetrying,
        onPress: handleRetry,
      }}
      icon="wifi-off"
      text={loadedAt > 0 ? loadedText(loadedAt) : undefined}
      title={m.mobile_connect_offline_title()}
    />
  );
};
