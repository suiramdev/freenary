import { EMPTY_AMOUNT_RANGE } from "@freenary/app-model/amount-bound";
import type { AmountRange } from "@freenary/app-model/amount-bound";
import { toggleCategory } from "@freenary/app-model/category-selection";
import {
  RECURRENCE_CONFIDENCES,
  RECURRENCE_FREQUENCIES,
} from "@freenary/app-model/recurring";
import {
  EMPTY_RECURRING_FILTER,
  recurringFilterCount,
  toggleConfidence,
  toggleFrequency,
} from "@freenary/app-model/recurring-filters";
import type {
  RecurringFilter,
  RecurringSortMode,
} from "@freenary/app-model/recurring-filters";
import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

import { useCategoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatDecimalCurrency } from "@/shared/lib/format-currency";
import { createStore } from "@/shared/lib/store";
import type { MenuAction, MenuEntry } from "@/shared/ui";

import { confidenceLabel, frequencyLabel } from "./recurrence-labels";
import { recurringQueryOptions } from "./recurring-query";

const COSTS: readonly AmountRange[] = [
  { ...EMPTY_AMOUNT_RANGE, max: 20 },
  { ...EMPTY_AMOUNT_RANGE, min: 50 },
  { ...EMPTY_AMOUNT_RANGE, min: 100 },
];

const costLabel = ({ max, min }: AmountRange, currency: string): string =>
  min > 0
    ? m.budget_filter_amount_from({
        amount: formatDecimalCurrency(min, currency),
      })
    : m.budget_filter_amount_upto({
        amount: formatDecimalCurrency(max, currency),
      });

const isSameRange = (left: AmountRange, right: AmountRange): boolean =>
  left.max === right.max && left.min === right.min;

const presentIn = <T>(listed: readonly T[], used: readonly T[]): T[] =>
  listed.filter((value) => used.includes(value));

interface Choices {
  categories: MenuAction[];
  confidences: MenuAction[];
  costs: MenuAction[];
  frequencies: MenuAction[];
}

const sectionsOf = ({
  categories,
  confidences,
  costs,
  frequencies,
}: Choices): MenuEntry[] =>
  [
    { actions: frequencies, title: m.budget_recurring_column_frequency() },
    { actions: costs, title: m.budget_recurring_filter_cost() },
    { actions: confidences, title: m.budget_recurring_column_confidence() },
    { actions: categories, title: m.budget_filter_category() },
  ].filter(({ actions }) => actions.length > 0);

interface RecurringChoice {
  filter: RecurringFilter;
  sort: RecurringSortMode;
}

const NOTHING_CHOSEN: RecurringChoice = {
  filter: EMPTY_RECURRING_FILTER,
  sort: "cost",
};

const store = createStore(NOTHING_CHOSEN);

const setSort = (sort: RecurringSortMode) =>
  store.set({ ...store.get(), sort });

const setFilter = (filter: RecurringFilter) =>
  store.set({ ...store.get(), filter });

const change = (patch: Partial<RecurringFilter>) =>
  setFilter({ ...store.get().filter, ...patch });

const clearFilter = () => setFilter(EMPTY_RECURRING_FILTER);

export const forgetRecurringFilter = () => store.set(NOTHING_CHOSEN);

export const useRecurringFilter = () => {
  const labelOf = useCategoryLabel();
  const { data: recurring } = useQuery(recurringQueryOptions());
  const { filter, sort } = useSyncExternalStore(store.subscribe, store.get);
  const items = recurring?.items ?? [];

  const choices: Choices = {
    categories: [...new Set(items.map(({ category }) => category))]
      .map((category) => ({
        isSelected: filter.categories.categories.includes(category),
        label: labelOf(category),
        onPress: () =>
          change({ categories: toggleCategory(filter.categories, category) }),
      }))
      .toSorted((left, right) =>
        left.label.localeCompare(right.label, getLocale())
      ),
    confidences: presentIn(
      RECURRENCE_CONFIDENCES,
      items.map(({ confidence }) => confidence)
    ).map((confidence) => ({
      isSelected: filter.confidences.includes(confidence),
      label: confidenceLabel(confidence),
      onPress: () =>
        change({
          confidences: toggleConfidence(filter.confidences, confidence),
        }),
    })),
    costs: COSTS.map((cost) => {
      const isSelected = isSameRange(filter.amount, cost);

      return {
        isSelected,
        label: costLabel(cost, recurring?.currency ?? "EUR"),
        onPress: () =>
          change({ amount: isSelected ? EMPTY_AMOUNT_RANGE : cost }),
      };
    }),
    frequencies: presentIn(
      RECURRENCE_FREQUENCIES,
      items.map(({ frequency }) => frequency)
    ).map((frequency) => ({
      isSelected: filter.frequencies.includes(frequency),
      label: frequencyLabel(frequency),
      onPress: () =>
        change({
          frequencies: toggleFrequency(filter.frequencies, frequency),
        }),
    })),
  };

  const isActive = recurringFilterCount(filter) > 0;

  const sorts: MenuEntry = {
    actions: [
      {
        isSelected: sort === "cost",
        label: m.budget_recurring_sort_cost(),
        onPress: () => setSort("cost"),
      },
      {
        isSelected: sort === "next",
        label: m.budget_recurring_sort_next(),
        onPress: () => setSort("next"),
      },
    ],
    title: m.budget_sort_label(),
  };

  return {
    actions: [
      sorts,
      ...sectionsOf(choices),
      ...(isActive
        ? [{ label: m.budget_filter_clear_all(), onPress: clearFilter }]
        : []),
    ],
    chosen: Object.values(choices)
      .flat()
      .filter(({ isSelected }) => isSelected),
    filter,
    isActive,
    sort,
  };
};
