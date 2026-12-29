import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Text } from "@/shared/ui";

const TOUCH = { bottom: 14, left: 14, right: 14, top: 14 } as const;

const styles = StyleSheet.create({
  header: {
    alignItems: "baseline",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  pressed: { opacity: 0.6 },
});

export const NotificationsHeader = ({
  isRead,
  onDismissAll,
}: {
  isRead: boolean;
  onDismissAll?: () => void;
}) => (
  <View style={styles.header}>
    <Text accessibilityRole="header" size="callout" weight="semibold">
      {isRead ? m.notifications_group_read() : m.notifications_group_unread()}
    </Text>
    {onDismissAll ? (
      <Pressable
        accessibilityRole="button"
        hitSlop={TOUCH}
        onPress={onDismissAll}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text size="footnote" tone="muted">
          {m.notifications_dismiss_all()}
        </Text>
      </Pressable>
    ) : null}
  </View>
);
