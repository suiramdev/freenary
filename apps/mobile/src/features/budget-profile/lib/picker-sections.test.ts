import { describe, expect, it } from "bun:test";

import { predefinedCategoryGroups } from "@freenary/domain/categories";

import { pickerSectionsOf } from "./picker-sections";

const categories = predefinedCategoryGroups().flatMap(
  ({ categories: entries, group }) => [group, ...entries]
);

const sectionsOf = (query: string, used: string[], suggested: string[] = []) =>
  pickerSectionsOf(
    { categories, query, suggested, used },
    { labelOf: ({ key }) => key, suggestedTitle: "Matches" }
  );

describe("pickerSectionsOf", () => {
  it("leaves out the categories that already have a line", () => {
    const keys = sectionsOf("", ["groceries"]).flatMap(
      (section) => section.data
    );

    expect(keys).toContain("health");
    expect(keys).not.toContain("groceries");
  });

  it("puts suggestions first, without the ones already used", () => {
    const [first] = sectionsOf("vet", ["groceries"], ["groceries", "health"]);

    expect(first).toEqual({
      data: ["health"],
      key: "suggested",
      title: "Matches",
    });
  });
});
