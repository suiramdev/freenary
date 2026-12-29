import type { ExecutionTimings } from "@freenary/app-model/execution-timings";
import type { UIMessage } from "ai";
import { useEffect, useSyncExternalStore } from "react";

import { createStore } from "@/shared/lib/store";

export interface ShownTrace {
  isLive: boolean;
  message: UIMessage;
  onRetry: (() => void) | undefined;
  timings: ExecutionTimings;
}

const shownTrace = createStore<ShownTrace | null>(null);

export const showTrace = (trace: ShownTrace): void => shownTrace.set(trace);

export const useShownTrace = (): ShownTrace | null =>
  useSyncExternalStore(shownTrace.subscribe, shownTrace.get);

export const useTraceUpdates = ({
  isLive,
  message,
  onRetry,
  timings,
}: ShownTrace): void => {
  useEffect(() => {
    if (shownTrace.get()?.message.id === message.id) {
      shownTrace.set({ isLive, message, onRetry, timings });
    }
  }, [isLive, message, onRetry, timings]);
};
