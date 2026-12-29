import { expect, test } from "bun:test";

import type { NotificationEntry } from "@freenary/app-model/notification-groups";

import { notificationSectionsOf, shownRowKey } from "./notification-sections";

const entry = (id: string, isRead = false): NotificationEntry => ({
  count: 1,
  createdAt: "2026-11-20T08:02:00.000Z",
  id,
  income: null,
  isRead,
  payment: null,
  type: "payment_made",
});

const NOTIFICATIONS = [entry("a"), entry("b"), entry("c"), entry("d", true)];

const keysOf = (expanded: ReadonlySet<string>) =>
  notificationSectionsOf(NOTIFICATIONS, expanded).map(({ data: rows }) =>
    rows.map(shownRowKey)
  );

test("keeps the repeats of a type folded under one row", () => {
  expect(keysOf(new Set())).toEqual([["a", "payment_made-unread"], ["d"]]);
});

test("lists the repeats after their row once it is expanded", () => {
  expect(keysOf(new Set(["payment_made-unread"]))).toEqual([
    ["a", "payment_made-unread", "b", "c"],
    ["d"],
  ]);
});
