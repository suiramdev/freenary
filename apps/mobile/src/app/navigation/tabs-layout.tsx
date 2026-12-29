import { NativeTabs } from "expo-router/native-tabs";
import type { ImageSourcePropType } from "react-native";

import { useBackgroundSync } from "@/features/account-sync";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { FONT_FAMILY } from "@/shared/ui";

import home from "../../../assets/tabs/home.png";
import menu from "../../../assets/tabs/menu.png";
import messages from "../../../assets/tabs/messages.png";
import receipt from "../../../assets/tabs/receipt.png";
import wealth from "../../../assets/tabs/wealth.png";

const TABS: readonly {
  icon: ImageSourcePropType;
  label: () => string;
  name: string;
}[] = [
  { icon: home, label: m.nav_home, name: "(home)" },
  { icon: messages, label: m.nav_ask, name: "ask" },
  { icon: receipt, label: m.nav_budget_transactions, name: "transactions" },
  { icon: wealth, label: m.nav_wealth, name: "wealth" },
  { icon: menu, label: m.nav_more, name: "more" },
];

export const TabsLayout = () => {
  const colors = useColors();

  useBackgroundSync();

  return (
    <NativeTabs
      labelStyle={{ fontFamily: FONT_FAMILY.medium }}
      tintColor={colors.nativeTint}
    >
      {TABS.map(({ icon, label, name }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Icon renderingMode="template" src={icon} />
          <NativeTabs.Trigger.Label>{label()}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
};
