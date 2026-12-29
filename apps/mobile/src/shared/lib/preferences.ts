import { SQLiteStorage } from "expo-sqlite/kv-store";

const storage = new SQLiteStorage("preferences");

export const preferences = {
  read: (key: string): string | null => storage.getItemSync(key),
  remove: (key: string): void => {
    storage.removeItemSync(key);
  },
  write: (key: string, value: string): void => {
    storage.setItemSync(key, value);
  },
};
