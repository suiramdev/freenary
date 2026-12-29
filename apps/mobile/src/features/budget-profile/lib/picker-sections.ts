import {
  budgetableCategories,
  budgetCategorySections,
} from "@freenary/app-model/budget-categories";
import type { CategoryEntry } from "@freenary/domain/categories";

export interface PickerSection {
  data: string[];
  key: string;
  title: string | null;
}

export const pickerSectionsOf = (
  {
    categories,
    query,
    suggested,
    used,
  }: {
    categories: readonly CategoryEntry[];
    query: string;
    suggested: readonly string[];
    used: readonly string[];
  },
  {
    labelOf,
    suggestedTitle,
  }: { labelOf: (entry: CategoryEntry) => string; suggestedTitle: string }
): PickerSection[] => {
  const offered = budgetableCategories(categories).filter(
    ({ key }) => !used.includes(key)
  );

  const matches = suggested.filter((key) =>
    offered.some((entry) => entry.key === key)
  );

  return [
    { data: matches, key: "suggested", title: suggestedTitle },
    ...budgetCategorySections(offered, query, labelOf).map(
      ({ heading, items, key }) => ({
        data: items.map((entry) => entry.key),
        key,
        title: heading ? labelOf(heading) : null,
      })
    ),
  ].filter((section) => section.data.length > 0);
};
