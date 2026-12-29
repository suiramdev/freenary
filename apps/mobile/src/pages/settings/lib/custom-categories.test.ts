import { expect, test } from "bun:test";

import type { CategoryEntry } from "@freenary/domain/categories";

import { customCategoriesOf, parentKeysFor } from "./custom-categories";

const custom = (
  key: string,
  parentKey: string | null,
  usageCount = 0
): CategoryEntry => ({
  color: "blue",
  icon: "CarIcon",
  isAssignable: true,
  isCustom: true,
  isGroup: parentKey === null,
  key,
  label: key,
  parentKey,
  usageCount,
});

const listed = [
  custom("custom:pets", null, 1),
  custom("custom:vet", "custom:pets", 2),
  custom("custom:gig", "income"),
];

test("counts the budget lines of a category with its subcategories", () => {
  const [pets, vet, gig] = customCategoriesOf(listed);

  expect(pets).toMatchObject({ budgetLineCount: 3, subcategoryCount: 1 });
  expect(vet).toMatchObject({ budgetLineCount: 2, subcategoryCount: 0 });
  expect(gig?.fallbackKey).toBe("other-income");
});

test("a category with subcategories cannot be nested, nor under itself", () => {
  const [pets, , gig] = customCategoriesOf(listed);

  expect(parentKeysFor(listed, pets ?? null)).toEqual([]);
  expect(parentKeysFor(listed, gig ?? null)).toContain("custom:pets");
  expect(parentKeysFor(listed, null)).toContain("spending");
});
