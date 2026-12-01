import { useSyncExternalStore } from "react";

import { subscriptionChoiceOf } from "@/entities/assistant-subscription";
import type { SubscriptionProviderId } from "@/entities/assistant-subscription";

export const SERVER_MODEL = "server";

const STORAGE_KEY = "freenary.assistant.model";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const read = (): string | null => localStorage.getItem(STORAGE_KEY);

const unknownUntilHydrated = () => null;

export const useRememberedModel = (): string | null =>
  useSyncExternalStore(subscribe, read, unknownUntilHydrated);

export const rememberModel = (modelId: string) => {
  localStorage.setItem(STORAGE_KEY, modelId);

  for (const listener of listeners) {
    listener();
  }
};

export const isBrowserChoice = (choice: string | null): choice is string =>
  choice !== null &&
  choice !== SERVER_MODEL &&
  subscriptionChoiceOf(choice) === null;

export const resolveModelChoice = (
  remembered: string | null,
  serverModel: string | null,
  deviceDefault: string | null,
  connected: readonly SubscriptionProviderId[] | null = []
): string | null => {
  const subscription = subscriptionChoiceOf(remembered);

  if (subscription !== null && connected === null) {
    return null;
  }

  if (subscription !== null && connected?.includes(subscription.provider)) {
    return remembered;
  }

  if (isBrowserChoice(remembered)) {
    return remembered;
  }

  return serverModel === null ? deviceDefault : SERVER_MODEL;
};
