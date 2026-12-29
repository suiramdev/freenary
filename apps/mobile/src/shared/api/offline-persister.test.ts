import { describe, expect, test } from "bun:test";

import { createOfflinePersister } from "./offline-persister";

const HOME = "https://home.example.com";
const OTHER = "https://other.example.com";

const answers = {
  buster: "1",
  clientState: { mutations: [], queries: [] },
  timestamp: 1,
};

const memoryStore = () => {
  const rows = new Map<string, string>();

  return {
    rows,
    store: {
      erase: () => {
        rows.clear();

        return Promise.resolve();
      },
      getItem: (key: string) => Promise.resolve(rows.get(key) ?? null),
      removeItem: (key: string) => {
        rows.delete(key);

        return Promise.resolve();
      },
      setItem: (key: string, value: string) => {
        rows.set(key, value);

        return Promise.resolve();
      },
    },
  };
};

const persisterFor = (
  store: ReturnType<typeof memoryStore>["store"],
  { isSignedIn, url }: { isSignedIn: boolean; url: string }
) =>
  createOfflinePersister({
    hasSession: () => Promise.resolve(isSignedIn),
    serverUrl: () => url,
    store,
    throttleTime: 0,
  });

const saved = async (isSignedIn: boolean) => {
  const memory = memoryStore();
  const persister = persisterFor(memory.store, { isSignedIn, url: HOME });

  await persister.persistClient(answers);
  await Bun.sleep(5);

  return memory;
};

describe("the offline copy", () => {
  test("comes back for the server it was saved from", async () => {
    const { store } = await saved(true);

    expect(
      await persisterFor(store, { isSignedIn: true, url: HOME }).restoreClient()
    ).toEqual(answers);
  });

  test("stays hidden from another server", async () => {
    const { store } = await saved(true);

    expect(
      await persisterFor(store, {
        isSignedIn: true,
        url: OTHER,
      }).restoreClient()
    ).toBeUndefined();
  });

  test("is not written once the session is gone", async () => {
    const { rows } = await saved(false);

    expect(rows.size).toBe(0);
  });

  test("is erased when the app opens without a session", async () => {
    const { rows, store } = await saved(true);

    expect(
      await persisterFor(store, {
        isSignedIn: false,
        url: HOME,
      }).restoreClient()
    ).toBeUndefined();

    expect(rows.size).toBe(0);
  });
});
