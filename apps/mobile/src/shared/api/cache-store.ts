import { Data, Effect } from "effect";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";

const DATABASE = "answers.db";
const KEY_NAME = "answers-key";
const KEY_BYTES = 32;

const DEVICE_ONLY = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

class CacheUnavailable extends Data.TaggedError("CacheUnavailable")<{
  readonly cause: unknown;
}> {}

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const encryptionKey = async (): Promise<string> => {
  const stored = await SecureStore.getItemAsync(KEY_NAME, DEVICE_ONLY);

  if (stored !== null) {
    return stored;
  }

  const created = toHex(await Crypto.getRandomBytesAsync(KEY_BYTES));
  await SecureStore.setItemAsync(KEY_NAME, created, DEVICE_ONLY);

  return created;
};

const openWithKey = async (): Promise<SQLite.SQLiteDatabase> => {
  const key = await encryptionKey();
  const database = await SQLite.openDatabaseAsync(DATABASE, {
    useNewConnection: true,
  });

  await database.execAsync(`PRAGMA key = "x'${key}'"`);
  await database.execAsync(
    "CREATE TABLE IF NOT EXISTS answers (key TEXT PRIMARY KEY, value TEXT NOT NULL)"
  );

  return database;
};

const connection: { current: Promise<SQLite.SQLiteDatabase> | null } = {
  current: null,
};

const erasing: { current: Promise<void> } = { current: Promise.resolve() };

const attempt = <T>(run: () => Promise<T>, fallback: T): Promise<T> =>
  Effect.runPromise(
    Effect.tryPromise({
      catch: (cause) => new CacheUnavailable({ cause }),
      try: run,
    }).pipe(
      Effect.catchTag("CacheUnavailable", (failure) =>
        Effect.logWarning(
          "The offline copy is unavailable",
          failure.cause
        ).pipe(Effect.as(fallback))
      )
    )
  );

const attemptWrite = (run: () => Promise<void>): Promise<null> =>
  attempt<null>(async () => {
    await run();

    return null;
  }, null);

const isDatabaseSaved = (): boolean =>
  new File(`file://${SQLite.defaultDatabaseDirectory}`, DATABASE).exists;

const deleteDatabase = (): Promise<null> =>
  attemptWrite(async () => {
    if (isDatabaseSaved()) {
      await SQLite.deleteDatabaseAsync(DATABASE);
    }
  });

const closeAndDelete = async (
  opened: Promise<SQLite.SQLiteDatabase> | null
): Promise<void> => {
  if (opened !== null) {
    await attemptWrite(async () => {
      const database = await opened;

      await database.closeAsync();
    });
  }

  await deleteDatabase();
  await SecureStore.deleteItemAsync(KEY_NAME, DEVICE_ONLY);
};

const eraseAfter = async (
  previous: Promise<void>,
  opened: Promise<SQLite.SQLiteDatabase> | null
): Promise<void> => {
  await Promise.allSettled([previous]);
  await closeAndDelete(opened);
};

const erase = (): Promise<void> => {
  const opened = connection.current;

  connection.current = null;
  erasing.current = eraseAfter(erasing.current, opened);

  return erasing.current;
};

const openOrReset = async (): Promise<SQLite.SQLiteDatabase> => {
  await Promise.allSettled([erasing.current]);

  const opened = await attempt<SQLite.SQLiteDatabase | null>(openWithKey, null);

  if (opened !== null) {
    return opened;
  }

  await deleteDatabase();

  return openWithKey();
};

const open = (): Promise<SQLite.SQLiteDatabase> => {
  connection.current ??= openOrReset();

  return connection.current;
};

export const cacheStore = {
  erase,
  getItem: (key: string): Promise<string | null> =>
    attempt(async () => {
      const database = await open();
      const row = await database.getFirstAsync<{ value: string }>(
        "SELECT value FROM answers WHERE key = ?",
        key
      );

      return row?.value ?? null;
    }, null),
  removeItem: async (key: string): Promise<void> => {
    await attemptWrite(async () => {
      const database = await open();
      await database.runAsync("DELETE FROM answers WHERE key = ?", key);
    });
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await attemptWrite(async () => {
      const database = await open();
      await database.runAsync(
        "INSERT OR REPLACE INTO answers (key, value) VALUES (?, ?)",
        key,
        value
      );
    });
  },
};
