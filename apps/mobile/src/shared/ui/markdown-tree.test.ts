import { describe, expect, it } from "bun:test";

import { parseMarkdown } from "./markdown-tree";

const words = (text: string) => ({ kind: "text" as const, text });

describe("parseMarkdown", () => {
  it("reads bold, italics and code inside a paragraph", () => {
    expect(parseMarkdown("You **spent _a lot_** on `food`.")).toEqual([
      {
        children: [
          words("You "),
          {
            children: [
              words("spent "),
              { children: [words("a lot")], kind: "italic" },
            ],
            kind: "strong",
          },
          words(" on "),
          { kind: "code", text: "food" },
          words("."),
        ],
        kind: "paragraph",
      },
    ]);
  });

  it("keeps the number a list starts at, and its nested list", () => {
    expect(parseMarkdown("3. Rent\n4. Food\n   - Market")).toEqual([
      {
        items: [
          [{ children: [words("Rent")], kind: "paragraph" }],
          [
            { children: [words("Food")], kind: "paragraph" },
            {
              items: [[{ children: [words("Market")], kind: "paragraph" }]],
              kind: "list",
              start: null,
            },
          ],
        ],
        kind: "list",
        start: 3,
      },
    ]);
  });

  it("splits a table in a header and rows", () => {
    expect(
      parseMarkdown("| Name | Spent |\n| - | - |\n| Rent | 780 |")
    ).toEqual([
      {
        header: [[words("Name")], [words("Spent")]],
        kind: "table",
        rows: [[[words("Rent")], [words("780")]]],
      },
    ]);
  });

  it("leaves out images and links the phone should not open", () => {
    expect(
      parseMarkdown("![x](https://a.b/c.png)[bank](javascript:alert(1))")
    ).toEqual([{ children: [words("bank")], kind: "paragraph" }]);
  });
});
