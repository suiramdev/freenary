import { foldForSearch } from "@freenary/app-model/search-text";

import type { IconName } from "@/shared/ui";

export interface SearchEntry {
  detail?: string;
  icon?: IconName;
  id: string;
  label: string;
  onOpen: () => void;
  value?: string;
}

export const matchingEntries = <
  T extends Pick<SearchEntry, "detail" | "label">,
>(
  entries: readonly T[],
  search: string
): T[] => {
  const typed = foldForSearch(search);

  return entries.filter(({ detail = "", label }) =>
    foldForSearch(`${label} ${detail}`).includes(typed)
  );
};
