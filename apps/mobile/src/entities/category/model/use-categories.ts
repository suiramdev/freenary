import type { CategoryEntry } from "@freenary/domain/categories";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";
import { useColors } from "@/shared/theme";

import {
  appearanceColor,
  appearanceIn,
  builtInAppearance,
} from "./category-color";
import { categoryEntryLabel, categoryLabel } from "./category-labels";

const NO_CATEGORIES: readonly CategoryEntry[] = [];

export const useCategories = ({
  isEnabled = true,
}: { isEnabled?: boolean } = {}): readonly CategoryEntry[] => {
  const { data: listed } = useQuery({
    ...orpc.settings.listCategories.queryOptions(),
    enabled: isEnabled,
  });

  return listed?.categories ?? NO_CATEGORIES;
};

export const useCategoryLabel = (): ((key: string) => string) => {
  const categories = useCategories();

  return (key) => {
    const custom = categories.find(
      (category) => category.isCustom && category.key === key
    );

    return custom ? categoryEntryLabel(custom) : categoryLabel(key);
  };
};

export const useCategoryColor = (): ((key: string) => string) => {
  const categories = useCategories();
  const colors = useColors();

  return (key) => appearanceColor(appearanceIn(key, categories), colors);
};

export const useCategoryAppearance = (key: string) => {
  const categories = useCategories({
    isEnabled: builtInAppearance(key) === null,
  });

  return appearanceIn(key, categories);
};
