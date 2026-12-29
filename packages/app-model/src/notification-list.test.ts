import { expect, test } from "bun:test";

import type { NotificationEntry } from "./notification-groups";
import {
  withNotificationsRead,
  withoutNotifications,
} from "./notification-list";

const entry = (id: string, isRead: boolean): NotificationEntry => ({
  count: 1,
  createdAt: "2026-11-20T08:02:00.000Z",
  id,
  income: null,
  isRead,
  payment: null,
  type: "transactions_to_check",
});

const LIST = {
  notifications: [entry("a", false), entry("b", false), entry("c", true)],
  unreadCount: 2,
};

test("removes notifications and counts only the unread ones as gone", () => {
  const list = withoutNotifications(LIST, new Set(["a", "c"]));

  expect(list?.notifications.map(({ id }) => id)).toEqual(["b"]);
  expect(list?.unreadCount).toBe(1);
});

test("marks a notification read once", () => {
  const read = withNotificationsRead(LIST, new Set(["a"]));

  expect(read?.notifications[0]?.isRead).toBe(true);
  expect(read?.unreadCount).toBe(1);
  expect(withNotificationsRead(read, new Set(["a"]))?.unreadCount).toBe(1);
});
