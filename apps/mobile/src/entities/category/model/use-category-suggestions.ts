import type {
  SpendingCategory,
  TransactionDirection,
} from "@freenary/domain/taxonomy";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { orpc } from "@/shared/api";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;
const STALE_MS = 5 * 60 * 1000;
const NO_SUGGESTIONS: readonly SpendingCategory[] = [];

export const useCategorySuggestions = ({
  currency,
  direction,
  query,
}: {
  currency?: string;
  direction: TransactionDirection;
  query: string;
}): { categories: readonly SpendingCategory[]; isSearching: boolean } => {
  const typed = query.trim().toLowerCase();
  const [settled, setSettled] = useState(typed);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(typed), DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [typed]);

  const { data: status } = useQuery({
    ...orpc.budget.getCategorySuggestionStatus.queryOptions(),
    staleTime: Number.POSITIVE_INFINITY,
  });

  const isAsking = status?.enabled === true && typed.length >= MIN_QUERY_LENGTH;

  const suggestions = useQuery({
    ...orpc.budget.suggestCategories.queryOptions({
      input: { currency, direction, query: settled },
    }),
    enabled: isAsking && settled === typed,
    meta: { errorShownInline: true, keepOffline: false },
    staleTime: STALE_MS,
  });

  if (!isAsking) {
    return { categories: NO_SUGGESTIONS, isSearching: false };
  }

  return {
    categories:
      settled === typed
        ? (suggestions.data?.categories ?? NO_SUGGESTIONS)
        : NO_SUGGESTIONS,
    isSearching: settled !== typed || suggestions.isFetching,
  };
};
