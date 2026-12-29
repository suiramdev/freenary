import { fullNameOf } from "@freenary/app-model/person-name";
import { userInitials } from "@freenary/app-model/user-initials";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { notificationsQueryOptions } from "@/features/notifications";
import { m } from "@/paraglide/messages.js";
import { HERO_GLASS } from "@/shared/theme";
import { HeroButton, Text } from "@/shared/ui";

import { useViewer } from "../model/use-viewer";

const styles = StyleSheet.create({
  initials: {
    alignItems: "center",
    backgroundColor: HERO_GLASS,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  pressed: { opacity: 0.6 },
});

export const SettingsButton = () => {
  const router = useRouter();
  const viewer = useViewer();

  return (
    <Pressable
      accessibilityLabel={m.nav_settings()}
      accessibilityRole="button"
      onPress={() => router.push("/settings")}
      style={({ pressed }) => [styles.initials, pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={1}
        size="callout"
        tone="onHero"
        weight="semibold"
      >
        {viewer ? userInitials(fullNameOf(viewer)) : ""}
      </Text>
    </Pressable>
  );
};

export const SearchButton = () => {
  const router = useRouter();

  return (
    <HeroButton
      icon="search"
      label={m.command_menu_title()}
      onPress={() => router.push("/search")}
    />
  );
};

export const NotificationsButton = () => {
  const router = useRouter();
  const { data: list } = useQuery(notificationsQueryOptions());
  const unreadCount = list?.unreadCount ?? 0;

  return (
    <HeroButton
      badge={unreadCount}
      icon="bell"
      label={
        unreadCount > 0
          ? m.nav_notifications_unread({ count: unreadCount })
          : m.nav_notifications()
      }
      onPress={() => router.push("/notifications")}
    />
  );
};
