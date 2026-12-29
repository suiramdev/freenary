import { describe, expect, it } from "bun:test";

import { Temporal } from "temporal-polyfill";

import { chatGroupsOf } from "./chat-groups";

const TODAY = Temporal.PlainDate.from("2026-12-10");

const chat = (id: string, day: string) => ({
  id,
  title: null,
  updatedAt: Temporal.PlainDateTime.from(`${day}T12:00`)
    .toZonedDateTime(Temporal.Now.timeZoneId())
    .toInstant()
    .toString(),
});

describe("chatGroupsOf", () => {
  it("separates today's chats from the earlier ones", () => {
    const recent = chat("recent", "2026-12-10");
    const old = chat("old", "2026-12-09");

    expect(chatGroupsOf([recent, old], TODAY)).toEqual([
      { data: [recent], period: "today" },
      { data: [old], period: "earlier" },
    ]);
  });

  it("leaves out an empty group", () => {
    expect(
      chatGroupsOf([chat("old", "2026-11-02")], TODAY).map(
        ({ period }) => period
      )
    ).toEqual(["earlier"]);
  });
});
