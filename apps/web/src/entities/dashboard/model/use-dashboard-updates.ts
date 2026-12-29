import type { DashboardUpdate } from "@freenary/app-model/dashboard-updates";
import { subscribeToDashboardUpdates } from "@freenary/app-model/dashboard-updates";
import { useEffect, useEffectEvent } from "react";

export const useDashboardUpdates = (
  onUpdate: (update: DashboardUpdate) => void
) => {
  const handleUpdate = useEffectEvent(onUpdate);

  useEffect(() => subscribeToDashboardUpdates(handleUpdate), []);
};
