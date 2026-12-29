import { describe, expect, it } from "bun:test";

import type { NotificationEntry } from "@freenary/app-model/notification-groups";

import { rememberShown, toAnnounce } from "./browser-notifications";

const entry = (id: string, isRead = false): NotificationEntry => ({
  count: 1,
  createdAt: "2026-11-30T08:00:00.000Z",
  id,
  income: null,
  isRead,
  payment: null,
  type: "transactions_to_check",
});

describe("toAnnounce", () => {
  it("announces only unread notifications not shown before", () => {
    expect(
      toAnnounce(
        [entry("a"), entry("b", true), entry("c")],
        new Set(["a"])
      ).map((notification) => notification.id)
    ).toEqual(["c"]);
  });
});

describe("rememberShown", () => {
  it("keeps the newest ids first, once each, up to 200", () => {
    const remembered = Array.from(
      { length: 200 },
      (_, index) => `old-${index}`
    );

    const next = rememberShown(remembered, ["new", "old-0"]);

    expect(next.slice(0, 2)).toEqual(["new", "old-0"]);
    expect(next).toHaveLength(200);
    expect(next).not.toContain("old-199");
  });
});
