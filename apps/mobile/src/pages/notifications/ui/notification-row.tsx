import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

import { NOTIFICATION_TEXT } from "../model/notification-text";
import { notificationTime } from "../model/notification-time";
import { NotificationIcon } from "./notification-icon";

const DISMISS_ACTION = "dismiss";
const DISMISS_THRESHOLD = 96;

const styles = StyleSheet.create({
  dismiss: {
    alignItems: "flex-end",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  dot: { alignSelf: "center", borderRadius: 5, height: 9, width: 9 },
  names: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});

export const NotificationRow = ({
  notification,
  onDismiss,
  onOpen,
  today,
}: {
  notification: NotificationEntry;
  onDismiss: () => void;
  onOpen: () => void;
  today: Temporal.PlainDate;
}) => {
  const colors = useColors();
  const isSwiped = useRef(false);
  const text = NOTIFICATION_TEXT[notification.type];
  const title = text.title(notification);
  const body = text.body(notification);
  const time = notificationTime(notification.createdAt, today);
  const label = `${title}. ${body}. ${time}`;

  return (
    <Swipeable
      friction={1.2}
      onSwipeableClose={() => {
        isSwiped.current = false;
      }}
      onSwipeableOpenStartDrag={() => {
        isSwiped.current = true;
      }}
      onSwipeableWillOpen={onDismiss}
      renderRightActions={() => (
        <View style={[styles.dismiss, { backgroundColor: colors.destructive }]}>
          <Text tone="onHero" weight="semibold">
            {m.notifications_dismiss_tooltip()}
          </Text>
        </View>
      )}
      rightThreshold={DISMISS_THRESHOLD}
    >
      <Pressable
        accessibilityActions={[
          { label: m.notifications_dismiss({ title }), name: DISMISS_ACTION },
        ]}
        accessibilityLabel={
          notification.isRead
            ? label
            : m.mobile_notifications_unread_label({ title: label })
        }
        accessibilityRole="button"
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === DISMISS_ACTION) {
            onDismiss();
          }
        }}
        onPress={() => {
          if (!isSwiped.current) {
            onOpen();
          }
        }}
        style={{ backgroundColor: colors.nativeGroup }}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <NotificationIcon type={notification.type} />
            <View style={styles.names}>
              <Text tabular weight="medium">
                {title}
              </Text>
              <Text size="small" tabular tone="muted">
                {body}
              </Text>
              <Text size="small" tabular tone="muted">
                {time}
              </Text>
            </View>
            {notification.isRead ? null : (
              <View
                style={[styles.dot, { backgroundColor: colors.brandPink }]}
              />
            )}
          </View>
        )}
      </Pressable>
    </Swipeable>
  );
};
