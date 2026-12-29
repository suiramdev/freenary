import { EXCLUSION_PRESET_FILTERS } from "@freenary/app-model/transaction-filter-list";
import type { ExclusionTransactionFilter } from "@freenary/domain/transaction-filters";

import { m } from "@/paraglide/messages.js";

export interface ExclusionPreset {
  filter: ExclusionTransactionFilter;
  label: () => string;
}

const [ANY_EXCLUSION, OF_ACCOUNTS, OF_MERCHANTS, OF_TRANSACTIONS] =
  EXCLUSION_PRESET_FILTERS;

export const EXCLUSION_PRESETS: readonly ExclusionPreset[] = [
  { filter: ANY_EXCLUSION, label: m.budget_filter_exclusion_any },
  { filter: OF_ACCOUNTS, label: m.budget_filter_exclusion_accounts },
  { filter: OF_MERCHANTS, label: m.budget_filter_exclusion_merchants },
  { filter: OF_TRANSACTIONS, label: m.budget_filter_exclusion_transactions },
];
