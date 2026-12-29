import { expect, test } from "bun:test";

import { preferencesIn } from "./preference-store";

const memoryStorage = () => {
  const values = new Map<string, string>();

  return {
    getAllKeysSync: () => [...values.keys()],
    getItemSync: (key: string) => values.get(key) ?? null,
    removeItemSync: (key: string) => {
      values.delete(key);
    },
    setItemSync: (key: string, value: string) => {
      values.set(key, value);
    },
  };
};

test("signing out erases the choices of the account and keeps those of the phone", () => {
  const { accountPreferences, preferences } = preferencesIn(memoryStorage());

  preferences.write("theme", "dark");
  accountPreferences.write("model", "gpt");
  accountPreferences.write("conversation", "42");
  accountPreferences.erase();

  expect(accountPreferences.read("model")).toBeNull();
  expect(accountPreferences.read("conversation")).toBeNull();
  expect(preferences.read("theme")).toBe("dark");
});
