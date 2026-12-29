import { SQLiteStorage } from "expo-sqlite/kv-store";

import { preferencesIn } from "./preference-store";

const storage = new SQLiteStorage("preferences");

export const { accountPreferences, preferences } = preferencesIn(storage);
