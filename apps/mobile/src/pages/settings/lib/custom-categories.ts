import type { CategoryEntry } from "@freenary/domain/categories";
import {
  CATEGORY_GROUP_FALLBACKS,
  COUNTED_CATEGORY_GROUPS,
  isCategoryGroup,
} from "@freenary/domain/taxonomy";

export interface CustomCategory {
  readonly budgetLineCount: number;
  readonly canMoveDown: boolean;
  readonly canMoveUp: boolean;
  readonly entry: CategoryEntry;
  readonly fallbackKey: string;
  readonly subcategoryCount: number;
}

const describe = (
  entry: CategoryEntry,
  categories: readonly CategoryEntry[]
): CustomCategory => {
  const children = categories.filter(
    ({ parentKey }) => parentKey === entry.key
  );

  const siblings = categories.filter(
    ({ isCustom, parentKey }) => isCustom && parentKey === entry.parentKey
  );

  const position = siblings.findIndex(({ key }) => key === entry.key);

  return {
    budgetLineCount: children.reduce(
      (count, { usageCount }) => count + usageCount,
      entry.usageCount
    ),
    canMoveDown: position < siblings.length - 1,
    canMoveUp: position > 0,
    entry,
    fallbackKey:
      entry.parentKey !== null && isCategoryGroup(entry.parentKey)
        ? CATEGORY_GROUP_FALLBACKS[entry.parentKey]
        : "uncategorised",
    subcategoryCount: children.length,
  };
};

export const customCategoriesOf = (
  categories: readonly CategoryEntry[]
): CustomCategory[] =>
  categories.flatMap((entry) =>
    entry.isCustom ? [describe(entry, categories)] : []
  );

export const parentKeysFor = (
  categories: readonly CategoryEntry[],
  edited: CustomCategory | null
): string[] =>
  edited !== null && edited.subcategoryCount > 0
    ? []
    : [
        ...COUNTED_CATEGORY_GROUPS,
        ...categories.flatMap(({ isCustom, isGroup, key }) =>
          isCustom && isGroup && key !== edited?.entry.key ? [key] : []
        ),
      ];

export const categoryIdOf = ({ key }: CategoryEntry): string =>
  key.split(":")[1] ?? "";
