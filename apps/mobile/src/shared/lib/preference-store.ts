const ACCOUNT_PREFIX = "account:";

export interface KeyValueStorage {
  getAllKeysSync: () => string[];
  getItemSync: (key: string) => string | null;
  removeItemSync: (key: string) => void;
  setItemSync: (key: string, value: string) => void;
}

export const preferencesIn = (storage: KeyValueStorage) => {
  const preferences = {
    read: (key: string): string | null => storage.getItemSync(key),
    remove: (key: string): void => {
      storage.removeItemSync(key);
    },
    write: (key: string, value: string): void => {
      storage.setItemSync(key, value);
    },
  };

  const accountPreferences = {
    erase: (): void => {
      for (const key of storage.getAllKeysSync()) {
        if (key.startsWith(ACCOUNT_PREFIX)) {
          storage.removeItemSync(key);
        }
      }
    },
    read: (key: string): string | null =>
      preferences.read(`${ACCOUNT_PREFIX}${key}`),
    write: (key: string, value: string): void => {
      preferences.write(`${ACCOUNT_PREFIX}${key}`, value);
    },
  };

  return { accountPreferences, preferences };
};
