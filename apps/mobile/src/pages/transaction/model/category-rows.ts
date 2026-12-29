import { categoryRowMatches } from "@freenary/app-model/category-search";
import {
  CATEGORY_GROUPS,
  categoriesForDirection,
  CATEGORY_GROUP_OF,
} from "@freenary/domain/taxonomy";
import type {
  SpendingCategory,
  TransactionDirection,
} from "@freenary/domain/taxonomy";

export interface CategorySection {
  data: SpendingCategory[];
  key: string;
  title: string;
}

interface CategoryNames {
  labelOf: (key: string) => string;
  suggestedTitle: string;
}

export const categorySectionsOf = (
  {
    direction,
    query,
    suggested,
  }: {
    direction: TransactionDirection;
    query: string;
    suggested: readonly SpendingCategory[];
  },
  { labelOf, suggestedTitle }: CategoryNames
): CategorySection[] => {
  const offered = categoriesForDirection(direction);
  const matches = suggested.filter((category) => offered.includes(category));
  const groups = CATEGORY_GROUPS.map((group) => ({
    data: offered.filter(
      (category) =>
        CATEGORY_GROUP_OF[category] === group &&
        categoryRowMatches(
          { group: labelOf(group), label: labelOf(category), value: category },
          query
        )
    ),
    key: group,
    title: labelOf(group),
  }));

  const main = direction === "incoming" ? "income" : "spending";

  return [
    { data: matches, key: "suggested", title: suggestedTitle },
    ...groups.filter(({ key }) => key === main),
    ...groups.filter(({ key }) => key !== main),
  ].filter((section) => section.data.length > 0);
};
