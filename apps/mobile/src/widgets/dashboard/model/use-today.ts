import { todayLocal } from "@freenary/app-model/calendar-day";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import type { Temporal } from "temporal-polyfill";

export const useToday = (): Temporal.PlainDate => {
  const [today, setToday] = useState(todayLocal);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", () => {
      const now = todayLocal();

      setToday((shown) => (shown.equals(now) ? shown : now));
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return today;
};
