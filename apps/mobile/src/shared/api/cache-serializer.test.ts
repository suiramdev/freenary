import { describe, expect, it } from "bun:test";

import { QueryClient, dehydrate } from "@tanstack/react-query";

import { deserializeCache, serializeCache } from "./cache-serializer";

describe("the offline copy", () => {
  it("gives back the dates the server sent as dates", () => {
    const queryClient = new QueryClient();
    const lastSyncedAt = new Date("2026-12-10T09:12:00Z");
    queryClient.setQueryData(["accounts"], { lastSyncedAt, name: undefined });

    const stored = serializeCache({
      buster: "1",
      clientState: dehydrate(queryClient),
      timestamp: 1,
    });

    const [query] = deserializeCache(stored).clientState.queries;

    expect(query?.state.data).toEqual({ lastSyncedAt, name: undefined });
  });
});
