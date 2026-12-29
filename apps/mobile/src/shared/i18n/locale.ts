import { getLocales } from "expo-localization";
import { useSyncExternalStore } from "react";

import {
  baseLocale,
  isLocale,
  overwriteGetLocale,
} from "@/paraglide/runtime.js";
import type { Locale } from "@/paraglide/runtime.js";

import { preferences } from "../lib/preferences";
import { createStore } from "../lib/store";

const LOCALE_KEY = "locale";

const deviceLocale = (): Locale => {
  const known = getLocales().find(({ languageCode }) => isLocale(languageCode));

  return isLocale(known?.languageCode) ? known.languageCode : baseLocale;
};

const storedLocale = (): Locale | null => {
  const stored = preferences.read(LOCALE_KEY);

  return isLocale(stored) ? stored : null;
};

const chosenLocale = createStore<Locale | null>(storedLocale());

const currentLocale = (): Locale => chosenLocale.get() ?? deviceLocale();

overwriteGetLocale(currentLocale);

export const chooseLocale = (locale: Locale): void => {
  preferences.write(LOCALE_KEY, locale);
  chosenLocale.set(locale);
};

export const useLocale = (): Locale =>
  useSyncExternalStore(chosenLocale.subscribe, currentLocale);
