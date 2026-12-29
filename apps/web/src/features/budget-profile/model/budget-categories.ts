import { budgetCategorySections } from "@freenary/app-model/budget-categories";
import type { CategorySection } from "@freenary/app-model/budget-categories";
import type { CategoryEntry } from "@freenary/domain/categories";

import { categoryEntryLabel } from "@/entities/category";

export { budgetableCategories } from "@freenary/app-model/budget-categories";
export type { CategorySection } from "@freenary/app-model/budget-categories";

export const toCategorySections = (
  categories: CategoryEntry[],
  query: string
): CategorySection[] =>
  budgetCategorySections(categories, query, categoryEntryLabel);
