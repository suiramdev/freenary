import { useSyncExternalStore } from "react";

import { safeLocalStorage } from "@/shared/lib/safe-storage";

export const SERVER_MODEL = "server";

const STORAGE_KEY = "freenary.assistant.model";

const listeners = new Set<() => void>();
let sessionModel: string | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const read = (): string | null =>
  safeLocalStorage.getItem(STORAGE_KEY) ?? sessionModel;

const unknownUntilHydrated = () => null;

export const useRememberedModel = (): string | null =>
  useSyncExternalStore(subscribe, read, unknownUntilHydrated);

export const rememberModel = (modelId: string) => {
  sessionModel = modelId;
  safeLocalStorage.setItem(STORAGE_KEY, modelId);

  for (const listener of listeners) {
    listener();
  }
};

export const resolveModelChoice = (
  remembered: string | null,
  serverModel: string | null,
  deviceDefault: string | null
): string | null => {
  if (remembered !== null && remembered !== SERVER_MODEL) {
    return remembered;
  }

  return serverModel === null ? deviceDefault : SERVER_MODEL;
};
