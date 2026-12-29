import { resolveCategorySlug } from "@freenary/domain/taxonomy";
import type { SpendingCategory } from "@freenary/domain/taxonomy";

export const pipelineCategory = (tx: {
  resolvedCategory: string | null;
}): SpendingCategory =>
  (tx.resolvedCategory ? resolveCategorySlug(tx.resolvedCategory) : null) ??
  "uncategorised";

export const effectiveCategory = (tx: {
  category: string | null;
  resolvedCategory: string | null;
}): SpendingCategory =>
  (tx.category ? resolveCategorySlug(tx.category) : null) ??
  pipelineCategory(tx);
