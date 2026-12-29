import { useSyncExternalStore } from "react";

import { createStore } from "../lib/store";

const reachable = createStore(true);

const GATEWAY_ERRORS = new Set([502, 503, 504]);

export const noteResponse = (status: number): void => {
  reachable.set(!GATEWAY_ERRORS.has(status));
};

export const noteNetworkFailure = (): void => {
  reachable.set(false);
};

export const useIsServerReachable = (): boolean =>
  useSyncExternalStore(reachable.subscribe, reachable.get);
