import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { SYNC_POLL_INTERVAL_MS } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { orpc } from "@/shared/api";

import { useSyncAccounts } from "./use-sync-accounts";

export const useBackgroundSync = () => {
  const { isRequestInFlight, sync } = useSyncAccounts();
  const connections = useQuery(
    orpc.bankConnection.listConnections.queryOptions()
  );

  const hasActiveConnection =
    connections.data?.connections.some(
      (connection) => connection.status === "ACTIVE"
    ) ?? false;

  const status = useQuery({
    ...orpc.budget.getSyncStatus.queryOptions({
      refetchInterval: (query) =>
        (query.state.data ?? null) === null && !isRequestInFlight
          ? false
          : SYNC_POLL_INTERVAL_MS,
    }),
    meta: { errorShownInline: true, keepOffline: false },
  });

  const progress = status.data ?? null;
  const phase = progress?.phase ?? null;
  const isIdle =
    status.isFetchedAfterMount && status.isSuccess && phase === null;

  const hasStarted = useRef(false);
  const lastPhase = useRef(phase);

  useEffect(() => {
    if (lastPhase.current !== phase) {
      lastPhase.current = phase;
      void invalidateBudgetData();
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== null) {
      hasStarted.current = true;

      return;
    }

    if (hasActiveConnection && isIdle && !hasStarted.current) {
      hasStarted.current = true;
      sync({});
    }
  }, [hasActiveConnection, isIdle, phase, sync]);

  return progress;
};
