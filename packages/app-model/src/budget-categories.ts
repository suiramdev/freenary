import type { CategoryEntry } from "@freenary/domain/categories";
import { isCategoryGroup, isCountedGroup } from "@freenary/domain/taxonomy";

import { foldForSearch } from "./search-text";

export interface CategorySection {
  heading: CategoryEntry | null;
  items: CategoryEntry[];
  key: string;
}

const isInUncountedGroup = (key: string | null): boolean =>
  key !== null && isCategoryGroup(key) && !isCountedGroup(key);

export const budgetableCategories = (
  categories: readonly CategoryEntry[]
): CategoryEntry[] =>
  categories.filter(
    (entry) =>
      !(isInUncountedGroup(entry.key) || isInUncountedGroup(entry.parentKey))
  );

export const budgetCategorySections = (
  categories: readonly CategoryEntry[],
  query: string,
  labelOf: (entry: CategoryEntry) => string
): CategorySection[] => {
  const needle = foldForSearch(query.trim());
  const sections: CategorySection[] = [];

  for (const entry of categories) {
    const isPredefinedGroup = entry.isGroup && !entry.isCustom;

    if (isPredefinedGroup) {
      sections.push({ heading: entry, items: [], key: entry.key });

      continue;
    }

    const matchesTranslatedLabel =
      !needle ||
      (entry.isAssignable && foldForSearch(labelOf(entry)).includes(needle));

    if (!matchesTranslatedLabel) {
      continue;
    }

    const parentSection = sections.find(
      (section) => section.key === entry.parentKey
    );

    if (parentSection) {
      parentSection.items.push(entry);

      continue;
    }

    sections.push({
      heading: null,
      items: [entry],
      key: entry.parentKey ?? entry.key,
    });
  }

  return sections.filter((section) => section.items.length > 0);
};
