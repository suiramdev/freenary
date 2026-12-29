import { ORPCError } from "@orpc/client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import {
  focusManager,
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";
import type {
  PersistQueryClientOptions,
  Persister,
} from "@tanstack/react-query-persist-client";
import { nativeApplicationVersion } from "expo-application";
import { AppState } from "react-native";

import { m } from "@/paraglide/messages.js";

import { createStore } from "../lib/store";
import { showToast } from "../lib/toast";
import { hasSession } from "./auth-client";
import { deserializeCache, serializeCache } from "./cache-serializer";
import { cacheStore } from "./cache-store";
import { server } from "./server";
import { ServerUnreachable } from "./server-fetch";

const STALE_TIME_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
export const OFFLINE_COPY_DAYS = 7;
const OFFLINE_COPY_MS = OFFLINE_COPY_DAYS * DAY_MS;
const PERSIST_THROTTLE_MS = 2000;
const MAX_RETRIES = 2;
const CACHE_KEY = "queries";

export const sessionRefusal = createStore(0);

const isUnauthorized = (error: Error): boolean =>
  error instanceof ORPCError && error.code === "UNAUTHORIZED";

const isUnreachable = (error: Error): boolean =>
  error instanceof ServerUnreachable;

export const noteSessionRefusal = (): void => {
  sessionRefusal.set(sessionRefusal.get() + 1);
};

const noteRefusal = (error: Error): boolean => {
  if (!isUnauthorized(error)) {
    return false;
  }

  noteSessionRefusal();

  return true;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: OFFLINE_COPY_MS,
      retry: (failures, error) =>
        !(error instanceof ORPCError && error.status < 500) &&
        failures < MAX_RETRIES,
      staleTime: STALE_TIME_MS,
    },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      const isHandledByCaller =
        mutation.options.onError !== undefined ||
        mutation.meta?.errorShownInline === true;

      if (noteRefusal(error) || isHandledByCaller) {
        return;
      }

      showToast({ text: m.mutation_error_generic(), tone: "error" });
    },
  }),
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (
        noteRefusal(error) ||
        isUnreachable(error) ||
        query.getObserversCount() === 0 ||
        query.meta?.errorShownInline === true
      ) {
        return;
      }

      showToast({
        action: {
          label: m.query_error_retry(),
          onPress: () => {
            query.invalidate();
          },
        },
        text: m.query_error_generic(),
        tone: "error",
      });
    },
  }),
});

const ownRow = (key: string): string => `${key}@${server.url()}`;

const savedAnswers = createAsyncStoragePersister({
  deserialize: deserializeCache,
  key: CACHE_KEY,
  serialize: serializeCache,
  storage: {
    getItem: (key) => cacheStore.getItem(ownRow(key)),
    removeItem: (key) => cacheStore.removeItem(ownRow(key)),
    setItem: async (key, value) => {
      if (await hasSession()) {
        await cacheStore.setItem(ownRow(key), value);
      }
    },
  },
  throttleTime: PERSIST_THROTTLE_MS,
});

const persister: Persister = {
  ...savedAnswers,
  restoreClient: async () => {
    const isKept = await hasSession();

    await (isKept ? null : cacheStore.erase());

    return isKept ? savedAnswers.restoreClient() : undefined;
  },
};

export const offlineCopyOptions = (): Omit<
  PersistQueryClientOptions,
  "queryClient"
> => ({
  buster: String(nativeApplicationVersion),
  dehydrateOptions: {
    shouldDehydrateMutation: () => false,
    shouldDehydrateQuery: (query) =>
      query.state.data !== undefined && query.meta?.keepOffline !== false,
  },
  maxAge: OFFLINE_COPY_MS,
  persister,
});

export const eraseOfflineCopy = async (): Promise<void> => {
  queryClient.removeQueries({ type: "inactive" });
  await cacheStore.erase();
};

export const eraseLocalData = async (): Promise<void> => {
  await queryClient.cancelQueries();
  queryClient.clear();
  await cacheStore.erase();
};

export const followAppFocus = (): (() => void) => {
  const subscription = AppState.addEventListener("change", (state) => {
    focusManager.setFocused(state === "active");
  });

  return () => {
    subscription.remove();
  };
};
