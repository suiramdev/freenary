import {
  AMOUNT_PRESETS,
  EXCLUSION_PRESET_FILTERS,
  pickedExclusionPreset,
  singleValueOf,
} from "@freenary/app-model/transaction-filter-list";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import {
  categoriesInGroup,
  TRANSACTION_DIRECTIONS,
} from "@freenary/domain/taxonomy";
import type { CategoryGroup } from "@freenary/domain/taxonomy";
import type {
  TransactionFilter,
  TransactionFilterField,
} from "@freenary/domain/transaction-filters";

import { categoryGroupLabel, categoryLabel } from "@/entities/category";
import {
  amountPresetLabel,
  directionLabel,
  fieldLabel,
  filterValueLabel,
  monthLabel,
  sortLabel,
  useFilterContext,
  withFieldFilter,
} from "@/features/transaction-filter";
import type { TransactionFilters } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { Menu, RowGroup, ValueRow } from "@/shared/ui";
import type { MenuEntry } from "@/shared/ui";

const EXCLUSION_LABELS = [
  m.budget_filter_exclusion_any,
  m.budget_filter_exclusion_accounts,
  m.budget_filter_exclusion_merchants,
  m.budget_filter_exclusion_transactions,
] as const;

const GROUPS_IN_ORDER = [
  "spending",
  "income",
  "investments",
  "transfers",
] as const satisfies readonly CategoryGroup[];

const SORTS = ["date", "amount"] as const;

const FieldMenu = ({
  actions,
  label,
  value,
}: {
  actions: readonly MenuEntry[];
  label: string;
  value: string;
}) => (
  <Menu actions={actions} isFullWidth label={`${label}, ${value}`}>
    <ValueRow accessory="chevrons-up-down" label={label} value={value} />
  </Menu>
);

const isSameMonth = (left: BudgetMonth | null, right: BudgetMonth): boolean =>
  left?.year === right.year && left.month === right.month;

export const FilterFields = ({
  draft,
  onChange,
}: {
  draft: TransactionFilters;
  onChange: (draft: TransactionFilters) => void;
}) => {
  const { accountName, accounts, currency, months } = useFilterContext();
  const { direction, filters, month, sort } = draft;
  const pickedCategory = singleValueOf(filters, "category");
  const pickedAccount = singleValueOf(filters, "account");
  const pickedAmount = filters.find((filter) => filter.field === "amount");
  const pickedExclusion = pickedExclusionPreset(filters);
  const company = filters.find((filter) => filter.field === "company");

  const valueOf = (field: TransactionFilterField): string => {
    const chosen = filters.filter((filter) => filter.field === field);

    return chosen.length === 0
      ? m.budget_filter_amount_any()
      : chosen
          .map((filter) => filterValueLabel(filter, currency, accountName))
          .join(", ");
  };

  const pick = (
    field: TransactionFilterField,
    filter: TransactionFilter | null
  ) => onChange(withFieldFilter(draft, field, filter));

  const anyOf = (field: TransactionFilterField): MenuEntry => ({
    isSelected: filters.every((filter) => filter.field !== field),
    label: m.budget_filter_amount_any(),
    onPress: () => pick(field, null),
  });

  const categories: MenuEntry[] = GROUPS_IN_ORDER.map((group) => ({
    actions: categoriesInGroup(group).map((category) => ({
      isSelected: category === pickedCategory,
      label: categoryLabel(category),
      onPress: () =>
        pick("category", {
          field: "category",
          operator: "is",
          values: [category],
        }),
    })),
    title: categoryGroupLabel(group),
  }));

  return (
    <RowGroup>
      {company ? (
        <FieldMenu
          actions={[
            {
              isSelected: true,
              label: filterValueLabel(company, currency, accountName),
              onPress: () => pick("company", company),
            },
            anyOf("company"),
          ]}
          label={fieldLabel("company")}
          value={valueOf("company")}
        />
      ) : null}
      <FieldMenu
        actions={[anyOf("category"), ...categories]}
        label={fieldLabel("category")}
        value={valueOf("category")}
      />
      {accounts.length > 0 ? (
        <FieldMenu
          actions={[
            anyOf("account"),
            ...accounts.map(({ id, name }) => ({
              isSelected: id === pickedAccount,
              label: name,
              onPress: () =>
                pick("account", {
                  field: "account",
                  operator: "is",
                  values: [id],
                }),
            })),
          ]}
          label={fieldLabel("account")}
          value={valueOf("account")}
        />
      ) : null}
      <FieldMenu
        actions={[
          anyOf("amount"),
          ...AMOUNT_PRESETS.map((preset) => ({
            isSelected:
              pickedAmount?.field === "amount" &&
              pickedAmount.operator === preset.operator &&
              pickedAmount.value === preset.minorUnits,
            label: amountPresetLabel(preset, currency),
            onPress: () =>
              pick("amount", {
                field: "amount",
                operator: preset.operator,
                value: preset.minorUnits,
              }),
          })),
        ]}
        label={fieldLabel("amount")}
        value={valueOf("amount")}
      />
      <FieldMenu
        actions={[
          {
            isSelected: month === null,
            label: m.budget_filter_amount_any(),
            onPress: () => onChange({ ...draft, month: null }),
          },
          ...months.map((listed) => ({
            isSelected: isSameMonth(month, listed),
            label: monthLabel(listed),
            onPress: () => onChange({ ...draft, month: listed }),
          })),
        ]}
        label={m.budget_filter_field_date()}
        value={month ? monthLabel(month) : m.budget_filter_amount_any()}
      />
      <FieldMenu
        actions={[
          anyOf("exclusion"),
          ...EXCLUSION_PRESET_FILTERS.map((preset, index) => ({
            isSelected: index === pickedExclusion,
            label: EXCLUSION_LABELS[index]?.() ?? fieldLabel("exclusion"),
            onPress: () => pick("exclusion", preset),
          })),
        ]}
        label={fieldLabel("exclusion")}
        value={valueOf("exclusion")}
      />
      <FieldMenu
        actions={[
          {
            isSelected: direction === null,
            label: m.budget_filter_amount_any(),
            onPress: () => onChange({ ...draft, direction: null }),
          },
          ...TRANSACTION_DIRECTIONS.map((listed) => ({
            isSelected: listed === direction,
            label: directionLabel(listed),
            onPress: () => onChange({ ...draft, direction: listed }),
          })),
        ]}
        label={m.manual_transaction_direction()}
        value={
          direction ? directionLabel(direction) : m.budget_filter_amount_any()
        }
      />
      <FieldMenu
        actions={SORTS.map((listed) => ({
          isSelected: listed === sort,
          label: sortLabel(listed),
          onPress: () => onChange({ ...draft, sort: listed }),
        }))}
        label={m.budget_sort_label()}
        value={sortLabel(sort)}
      />
    </RowGroup>
  );
};
