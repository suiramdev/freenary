import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { Persister } from "@tanstack/react-query-persist-client";

import { deserializeCache, serializeCache } from "./cache-serializer";

const CACHE_KEY = "queries";

export interface AnswerStore {
  erase: () => Promise<void>;
  getItem: (key: string) => Promise<string | null>;
  removeItem: (key: string) => Promise<void>;
  setItem: (key: string, value: string) => Promise<void>;
}

export const createOfflinePersister = ({
  hasSession,
  serverUrl,
  store,
  throttleTime,
}: {
  hasSession: () => Promise<boolean>;
  serverUrl: () => string | null;
  store: AnswerStore;
  throttleTime: number;
}): Persister => {
  const ownRow = (key: string): string => `${key}@${serverUrl()}`;

  const savedAnswers = createAsyncStoragePersister({
    deserialize: deserializeCache,
    key: CACHE_KEY,
    serialize: serializeCache,
    storage: {
      getItem: (key) => store.getItem(ownRow(key)),
      removeItem: (key) => store.removeItem(ownRow(key)),
      setItem: async (key, value) => {
        if (await hasSession()) {
          await store.setItem(ownRow(key), value);
        }
      },
    },
    throttleTime,
  });

  return {
    ...savedAnswers,
    restoreClient: async () => {
      const isKept = await hasSession();

      await (isKept ? null : store.erase());

      return isKept ? savedAnswers.restoreClient() : undefined;
    },
  };
};
