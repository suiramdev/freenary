import { Stack } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { useStackOptions } from "@/shared/ui";

const TAB_TITLES = new Map([
  ["ask", m.nav_ask],
  ["index", m.nav_home],
  ["more", m.nav_more],
  ["transactions", m.nav_budget_transactions],
  ["wealth", m.nav_wealth],
]);

export const TabStack = () => {
  const options = useStackOptions();

  return (
    <Stack
      screenOptions={({ route }) => ({
        ...options,
        title: TAB_TITLES.get(route.name)?.(),
      })}
    />
  );
};
