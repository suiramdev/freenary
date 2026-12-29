import { MAX_TRANSACTION_FILTERS } from "@freenary/domain/transaction-filters";
import type {
  AmountFilterOperator,
  ExclusionTransactionFilter,
  TransactionFilter,
} from "@freenary/domain/transaction-filters";
import { Temporal } from "temporal-polyfill";

export interface AmountPreset {
  minorUnits: number;
  operator: Extract<AmountFilterOperator, "gt" | "lt">;
}

export interface MonthChoice {
  isCurrent: boolean;
  label: string;
  month: number;
  year: number;
}

const CENTS = 100;

export const AMOUNT_PRESETS: readonly AmountPreset[] = [
  { minorUnits: 50 * CENTS, operator: "gt" },
  { minorUnits: 100 * CENTS, operator: "gt" },
  { minorUnits: 20 * CENTS, operator: "lt" },
];

export const EXCLUSION_PRESET_FILTERS: readonly [
  any: ExclusionTransactionFilter,
  ofAccounts: ExclusionTransactionFilter,
  ofMerchants: ExclusionTransactionFilter,
  ofTransactions: ExclusionTransactionFilter,
] = [
  {
    field: "exclusion",
    operator: "isAnyOf",
    values: ["account", "merchant", "transaction"],
  },
  { field: "exclusion", operator: "is", values: ["account"] },
  { field: "exclusion", operator: "is", values: ["merchant"] },
  { field: "exclusion", operator: "is", values: ["transaction"] },
];

const sameExclusionFilter = (
  left: ExclusionTransactionFilter,
  right: ExclusionTransactionFilter
) =>
  left.operator === right.operator &&
  left.values.length === right.values.length &&
  left.values.every((value) => right.values.includes(value));

export const pickedExclusionPreset = (
  filters: readonly TransactionFilter[]
): number => {
  const matching = filters.filter((filter) => filter.field === "exclusion");
  const [only] = matching;

  if (matching.length !== 1 || only?.field !== "exclusion") {
    return -1;
  }

  return EXCLUSION_PRESET_FILTERS.findIndex((preset) =>
    sameExclusionFilter(preset, only)
  );
};

const MONTHS_LISTED = 6;

export const replacingField = (
  filters: readonly TransactionFilter[],
  filter: TransactionFilter
): TransactionFilter[] => [
  ...filters.filter((kept) => kept.field !== filter.field),
  filter,
];

export const singleValueOf = (
  filters: readonly TransactionFilter[],
  field: "account" | "category"
): string | null => {
  const matching = filters.filter((filter) => filter.field === field);
  const [only] = matching;

  if (
    matching.length !== 1 ||
    only === undefined ||
    only.field === "amount" ||
    only.operator !== "is"
  ) {
    return null;
  }

  return only.values[0] ?? null;
};

export const recentMonths = ({
  current,
  first,
  last,
  locale,
}: {
  current: { month: number; year: number } | null;
  first: Temporal.PlainYearMonth | undefined;
  last: Temporal.PlainYearMonth;
  locale: string;
}): MonthChoice[] =>
  Array.from({ length: MONTHS_LISTED }, (_, back) => {
    const listed = last.subtract({ months: back });

    return first !== undefined &&
      Temporal.PlainYearMonth.compare(listed, first) < 0
      ? []
      : [
          {
            isCurrent:
              current !== null &&
              current.year === listed.year &&
              current.month === listed.month - 1,
            label: listed.toPlainDate({ day: 1 }).toLocaleString(locale, {
              month: "long",
              year: "numeric",
            }),
            month: listed.month - 1,
            year: listed.year,
          },
        ];
  }).flat();

export const canAddFilter = (filters: readonly TransactionFilter[]) =>
  filters.length < MAX_TRANSACTION_FILTERS;

export const withoutFilterAt = (
  filters: readonly TransactionFilter[],
  index: number
): TransactionFilter[] =>
  filters.filter((_filter, position) => position !== index);

const canonicalFilter = (filter: TransactionFilter) =>
  filter.field === "amount"
    ? filter
    : { ...filter, values: [...filter.values].toSorted() };

export const searchKey = (
  filters: readonly TransactionFilter[],
  search: string
): string =>
  JSON.stringify({
    filters: filters
      .map((filter) => JSON.stringify(canonicalFilter(filter)))
      .toSorted(),
    search: search.trim(),
  });
