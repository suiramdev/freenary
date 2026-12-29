import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import { Pressable, StyleSheet } from "react-native";

import { useColors } from "@/shared/theme";
import { Icon, Text } from "@/shared/ui";

import { NOTIFICATION_TEXT } from "../model/notification-text";
import { NotificationIcon } from "./notification-icon";

const styles = StyleSheet.create({
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});

export const BundleRow = ({
  isExpanded,
  notifications,
  onToggle,
}: {
  isExpanded: boolean;
  notifications: readonly NotificationEntry[];
  onToggle: () => void;
}) => {
  const colors = useColors();
  const [first] = notifications;

  if (!first) {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      onPress={onToggle}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <NotificationIcon type={first.type} />
      <Text style={styles.label} tone="muted">
        {NOTIFICATION_TEXT[first.type].bundle(notifications.length)}
      </Text>
      <Icon
        color={colors.mutedForeground}
        name={isExpanded ? "chevron-down" : "chevron-right"}
        size={18}
      />
    </Pressable>
  );
};
