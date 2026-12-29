import { withoutFilterAt } from "@freenary/app-model/transaction-filter-list";
import { ScrollView, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { FilterChip } from "@/shared/ui";

import {
  directionLabel,
  fieldLabel,
  filterValueLabel,
  monthLabel,
  sortLabel,
  uncapitalised,
} from "../model/filter-labels";
import {
  changeTransactionFilters,
  hasActiveFilters,
  useTransactionFilters,
} from "../model/transaction-filters";
import { useFilterContext } from "../model/use-filter-context";

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -16 },
  row: { gap: 8, paddingBottom: 18, paddingHorizontal: 16, paddingTop: 2 },
});

interface Chip {
  field: string;
  key: string;
  onRemove: () => void;
  value: string;
}

const useChips = (): Chip[] => {
  const { direction, filters, month, sort } = useTransactionFilters();
  const { accountName, currency } = useFilterContext();

  const chips: Chip[] = filters.map((filter, index) => {
    const label = filterValueLabel(filter, currency, accountName);

    return {
      field: fieldLabel(filter.field),
      key: `${filter.field}-${index}`,
      onRemove: () =>
        changeTransactionFilters({ filters: withoutFilterAt(filters, index) }),
      value: filter.field === "amount" ? uncapitalised(label) : label,
    };
  });

  if (month !== null) {
    chips.push({
      field: m.budget_filter_field_date(),
      key: "month",
      onRemove: () => changeTransactionFilters({ month: null }),
      value: monthLabel(month),
    });
  }

  if (direction !== null) {
    chips.push({
      field: m.manual_transaction_direction(),
      key: "direction",
      onRemove: () => changeTransactionFilters({ direction: null }),
      value: directionLabel(direction),
    });
  }

  if (sort !== "date") {
    chips.push({
      field: m.budget_sort_label(),
      key: "sort",
      onRemove: () => changeTransactionFilters({ sort: "date" }),
      value: sortLabel(sort),
    });
  }

  return chips;
};

export const ActiveFilterChips = ({ onOpen }: { onOpen: () => void }) => {
  const chips = useChips();
  const isShown = hasActiveFilters(useTransactionFilters());

  if (!isShown) {
    return null;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.row}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
    >
      {chips.map(({ field, key, onRemove, value }) => (
        <FilterChip
          field={field}
          key={key}
          onPress={onOpen}
          onRemove={onRemove}
          removeLabel={m.budget_filter_token_remove({
            filter: `${field} ${value}`,
          })}
          value={value}
        />
      ))}
    </ScrollView>
  );
};
