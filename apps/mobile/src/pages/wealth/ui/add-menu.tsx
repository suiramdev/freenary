import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { HERO_GLASS, ON_HERO, useColors } from "@/shared/theme";
import { Icon, Menu } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  onHero: { backgroundColor: HERO_GLASS },
});

export const AddMenu = ({ surface }: { surface: "bar" | "hero" }) => {
  const colors = useColors();
  const router = useRouter();
  const isOnHero = surface === "hero";

  return (
    <Menu
      actions={[
        {
          icon: "landmark",
          label: m.settings_bank_accounts_connect(),
          onPress: () => router.push("/connect-bank"),
        },
        {
          icon: "house",
          label: m.manual_account_add(),
          onPress: () => router.push("/new-asset"),
        },
      ]}
      label={m.mobile_wealth_add()}
    >
      <View style={[styles.button, isOnHero && styles.onHero]}>
        <Icon color={isOnHero ? ON_HERO : colors.foreground} name="plus" />
      </View>
    </Menu>
  );
};
