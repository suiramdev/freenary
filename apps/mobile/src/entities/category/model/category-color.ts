import {
  categoryGroupAppearance,
  predefinedCategoryAppearance,
} from "@freenary/domain/categories";
import type { CategoryAppearance } from "@freenary/domain/categories";
import { isCategoryGroup, isSpendingCategory } from "@freenary/domain/taxonomy";
import type { CategoryColor } from "@freenary/domain/taxonomy";

import type { Colors } from "@/shared/config";

const CHART_COLORS = {
  blue: "chartBlue",
  green: "chartGreen",
  grey: "chartGrey",
  orange: "chartOrange",
  pink: "chartPink",
  purple: "chartPurple",
  red: "chartRed",
} as const satisfies Record<CategoryColor, keyof Colors>;

const UNKNOWN: CategoryAppearance = {
  color: "grey",
  icon: "DotsThreeIcon",
  slot: "grey",
};

export const builtInAppearance = (key: string): CategoryAppearance | null => {
  if (isSpendingCategory(key)) {
    return predefinedCategoryAppearance(key);
  }

  return isCategoryGroup(key) ? categoryGroupAppearance(key) : null;
};

export const appearanceColor = (
  { color, slot }: CategoryAppearance,
  colors: Colors
): string => (slot ? colors.category[slot] : colors[CHART_COLORS[color]]);

export const appearanceIn = (
  key: string,
  customs: readonly (CategoryAppearance & { key: string })[]
): CategoryAppearance =>
  builtInAppearance(key) ??
  customs.find((custom) => custom.key === key) ??
  UNKNOWN;
