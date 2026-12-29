import { categoryPaletteSlot } from "@freenary/domain/taxonomy";
import type { SpendingCategory } from "@freenary/domain/taxonomy";

export const categoryChartColor = (category: SpendingCategory): string =>
  `var(--category-${categoryPaletteSlot(category)})`;
