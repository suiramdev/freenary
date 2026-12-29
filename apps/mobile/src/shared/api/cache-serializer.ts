import { StandardRPCJsonSerializer } from "@orpc/client/standard";
import type { PersistedClient } from "@tanstack/react-query-persist-client";

const serializer = new StandardRPCJsonSerializer();

export const serializeCache = (persisted: PersistedClient): string => {
  const [json, meta] = serializer.serialize(persisted);

  return JSON.stringify({ json, meta });
};

export const deserializeCache = (stored: string): PersistedClient => {
  const { json, meta } = JSON.parse(stored);

  // SAFETY: only serializeCache writes this store, and the cache is dropped when its buster changes
  return serializer.deserialize(json, meta) as PersistedClient;
};
