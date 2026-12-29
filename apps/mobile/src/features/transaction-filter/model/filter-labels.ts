import { readableName } from "@freenary/app-model/merchant-name";
import type { AmountPreset } from "@freenary/app-model/transaction-filter-list";
import type { BudgetMonth } from "@freenary/domain/budget-month";
import type { TransactionDirection } from "@freenary/domain/taxonomy";
import type {
  AmountTransactionFilter,
  ExclusionFilterValue,
  ListFilterOperator,
  TransactionFilter,
  TransactionFilterField,
} from "@freenary/domain/transaction-filters";
import { Temporal } from "temporal-polyfill";

import { categoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";

import type { TransactionSort } from "./transaction-filters";

export type AccountNameOf = (accountId: string) => string;

const FIELD_LABELS = {
  account: m.budget_filter_field_account,
  amount: m.budget_filter_field_amount,
  category: m.budget_filter_field_category,
  company: m.budget_filter_field_company,
  exclusion: m.budget_filter_field_exclusion,
} satisfies Record<TransactionFilterField, () => string>;

const OPERATOR_LABELS = {
  is: m.budget_filter_operator_is,
  isAnyOf: m.budget_filter_operator_is_any_of,
  isNot: m.budget_filter_operator_is_not,
} satisfies Record<ListFilterOperator, () => string>;

const EXCLUSION_LABELS = {
  account: m.budget_filter_exclusion_account,
  merchant: m.budget_filter_exclusion_merchant,
  transaction: m.budget_filter_exclusion_transaction,
} satisfies Record<ExclusionFilterValue, () => string>;

const DIRECTION_LABELS = {
  incoming: m.budget_tab_incoming_unknown,
  outgoing: m.budget_tab_outgoing_unknown,
} satisfies Record<TransactionDirection, () => string>;

const SORT_LABELS = {
  amount: m.budget_sort_amount,
  date: m.budget_sort_date,
} satisfies Record<TransactionSort, () => string>;

export const fieldLabel = (field: TransactionFilterField): string =>
  FIELD_LABELS[field]();

export const directionLabel = (direction: TransactionDirection): string =>
  DIRECTION_LABELS[direction]();

export const sortLabel = (sort: TransactionSort): string => SORT_LABELS[sort]();

export const monthLabel = ({ month, year }: BudgetMonth): string =>
  Temporal.PlainDate.from({ day: 1, month: month + 1, year }).toLocaleString(
    getLocale(),
    { month: "long", year: "numeric" }
  );

export const amountPresetLabel = (
  { minorUnits, operator }: AmountPreset,
  currency: string
): string => {
  const amount = formatCurrency(minorUnits, currency);

  return operator === "gt"
    ? m.budget_filter_amount_over({ amount })
    : m.budget_filter_amount_under({ amount });
};

export const amountLabel = (
  { operator, value }: AmountTransactionFilter,
  currency: string
): string =>
  operator === "eq"
    ? formatCurrency(value, currency)
    : amountPresetLabel({ minorUnits: value, operator }, currency);

const valueLabels = (
  filter: Exclude<TransactionFilter, AmountTransactionFilter>,
  accountName: AccountNameOf
): string[] => {
  if (filter.field === "category") {
    return filter.values.map(categoryLabel);
  }

  if (filter.field === "exclusion") {
    return filter.values.map((value) => EXCLUSION_LABELS[value]());
  }

  return filter.field === "account"
    ? filter.values.map(accountName)
    : filter.values.map(readableName);
};

export const filterValueLabel = (
  filter: TransactionFilter,
  currency: string,
  accountName: AccountNameOf
): string => {
  if (filter.field === "amount") {
    return amountLabel(filter, currency);
  }

  const values = new Intl.ListFormat(getLocale(), {
    type: "disjunction",
  }).format(valueLabels(filter, accountName));

  return filter.operator === "isNot"
    ? `${OPERATOR_LABELS.isNot()} ${values}`
    : values;
};

export const uncapitalised = (label: string): string =>
  `${label.charAt(0).toLocaleLowerCase(getLocale())}${label.slice(1)}`;
