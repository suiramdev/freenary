import type { ReasoningEffort } from "@freenary/domain/assistant-subscription";
import { useSyncExternalStore } from "react";

import { accountPreferences } from "@/shared/lib/preferences";
import { createStore } from "@/shared/lib/store";

const createRemembered = (key: string) => {
  const store = createStore(accountPreferences.read(key));

  return {
    remember: (value: string): void => {
      accountPreferences.write(key, value);
      store.set(value);
    },
    subscribe: store.subscribe,
    value: store.get,
  };
};

const model = createRemembered("assistant-model");
const effort = createRemembered("assistant-effort");

export const rememberModel = (choice: string): void => model.remember(choice);

export const rememberEffort = (choice: ReasoningEffort): void =>
  effort.remember(choice);

export const useRememberedModel = (): string | null =>
  useSyncExternalStore(model.subscribe, model.value);

export const useRememberedEffort = (): string | null =>
  useSyncExternalStore(effort.subscribe, effort.value);
