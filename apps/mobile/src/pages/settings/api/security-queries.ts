import { instantOf } from "@freenary/app-model/date-boundary";
import { queryOptions } from "@tanstack/react-query";
import type { Temporal } from "temporal-polyfill";

import { askAuth, queryClient } from "@/shared/api";

export interface SignedInSession {
  readonly createdAt: Temporal.Instant;
  readonly id: string;
  readonly isCurrent: boolean;
  readonly token: string;
  readonly updatedAt: Temporal.Instant;
  readonly userAgent: string | null;
}

export interface LinkedAccount {
  readonly id: string;
  readonly providerId: string;
}

export interface ApiKey {
  readonly expiresAt: Temporal.Instant | null;
  readonly id: string;
  readonly lastRequest: Temporal.Instant | null;
  readonly name: string | null;
  readonly start: string | null;
}

const SESSIONS_KEY = ["auth", "sessions"];
const ACCOUNTS_KEY = ["auth", "accounts"];
const API_KEYS_KEY = ["auth", "api-keys"];

const NEVER_SAVED = { errorShownInline: true, keepOffline: false };

export const sessionsQueryOptions = () =>
  queryOptions({
    meta: NEVER_SAVED,
    queryFn: async (): Promise<SignedInSession[]> => {
      const [sessions, current] = await Promise.all([
        askAuth((client) => client.listSessions()),
        askAuth((client) => client.getSession()),
      ]);

      return sessions.map(({ createdAt, id, token, updatedAt, userAgent }) => ({
        createdAt: instantOf(createdAt),
        id,
        isCurrent: id === current?.session.id,
        token,
        updatedAt: instantOf(updatedAt),
        userAgent: userAgent ?? null,
      }));
    },
    queryKey: SESSIONS_KEY,
  });

export const linkedAccountsQueryOptions = () =>
  queryOptions({
    meta: NEVER_SAVED,
    queryFn: async (): Promise<LinkedAccount[]> => {
      const accounts = await askAuth((client) => client.listAccounts());

      return accounts.map(({ id, providerId }) => ({ id, providerId }));
    },
    queryKey: ACCOUNTS_KEY,
  });

export const apiKeysQueryOptions = () =>
  queryOptions({
    meta: NEVER_SAVED,
    queryFn: async (): Promise<ApiKey[]> => {
      const { apiKeys } = await askAuth((client) => client.apiKey.list());

      return apiKeys.map(({ expiresAt, id, lastRequest, name, start }) => ({
        expiresAt: expiresAt === null ? null : instantOf(expiresAt),
        id,
        lastRequest: lastRequest === null ? null : instantOf(lastRequest),
        name,
        start,
      }));
    },
    queryKey: API_KEYS_KEY,
  });

export const refreshSessions = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });

export const refreshLinkedAccounts = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY });

export const refreshApiKeys = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: API_KEYS_KEY });
