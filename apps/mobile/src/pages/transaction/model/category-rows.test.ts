import { describe, expect, it } from "bun:test";

import { categorySectionsOf } from "./category-rows";

const NAMES = { labelOf: (key: string) => key, suggestedTitle: "Matches" };

const sectionsFor = (
  overrides: Partial<Parameters<typeof categorySectionsOf>[0]>
) =>
  categorySectionsOf(
    { direction: "outgoing", query: "", suggested: [], ...overrides },
    NAMES
  );

describe("categorySectionsOf", () => {
  it("lists the direction's own group first", () => {
    expect(sectionsFor({})[0]?.key).toBe("spending");
    expect(sectionsFor({ direction: "incoming" })[0]?.key).toBe("income");
  });

  it("puts what the search suggests first, without what the direction cannot take", () => {
    const [first] = sectionsFor({
      query: "carrefour",
      suggested: ["salary", "groceries"],
    });

    expect(first).toEqual({
      data: ["groceries"],
      key: "suggested",
      title: "Matches",
    });
  });

  it("keeps only the categories the search matches", () => {
    expect(sectionsFor({ query: "grocer" })).toEqual([
      { data: ["groceries"], key: "spending", title: "spending" },
    ]);
  });
});
