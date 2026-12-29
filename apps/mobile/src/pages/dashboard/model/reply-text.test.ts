import { expect, test } from "bun:test";

import { replyText } from "./reply-text";

test("replyText keeps the assistant's words without code or emphasis", () => {
  expect(
    replyText({
      id: "1",
      parts: [
        { text: "Done.\n```json\n{}\n```", type: "text" },
        { type: "step-start" },
        { text: "The **bills** are first.", type: "text" },
      ],
      role: "assistant",
    })
  ).toBe("Done.\n\nThe bills are first.");
});

test("replyText is empty for the user's own message or none", () => {
  expect(
    replyText({
      id: "1",
      parts: [{ text: "Put the bills first", type: "text" }],
      role: "user",
    })
  ).toBe("");

  // oxlint-disable-next-line unicorn/no-useless-undefined -- a chat without messages has no last one
  expect(replyText(undefined)).toBe("");
});
