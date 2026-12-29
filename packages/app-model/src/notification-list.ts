import type { NotificationEntry } from "./notification-groups";

export interface NotificationList {
  notifications: NotificationEntry[];
  unreadCount: number;
}

const unreadAfter = (
  { notifications, unreadCount }: NotificationList,
  ids: ReadonlySet<string>
): number =>
  Math.max(
    0,
    unreadCount -
      notifications.filter(({ id, isRead }) => ids.has(id) && !isRead).length
  );

export const withoutNotifications = (
  list: NotificationList | undefined,
  ids: ReadonlySet<string>
): NotificationList | undefined =>
  list && {
    notifications: list.notifications.filter(({ id }) => !ids.has(id)),
    unreadCount: unreadAfter(list, ids),
  };

export const withNotificationsRead = (
  list: NotificationList | undefined,
  ids: ReadonlySet<string>
): NotificationList | undefined =>
  list && {
    notifications: list.notifications.map((notification) =>
      ids.has(notification.id)
        ? { ...notification, isRead: true }
        : notification
    ),
    unreadCount: unreadAfter(list, ids),
  };
