import type {
  RecurrenceConfidence,
  RecurrenceFrequency,
  RecurrenceKind,
} from "@freenary/app-model/recurring";

import { m } from "@/paraglide/messages.js";

const FREQUENCIES = {
  annual: m.budget_recurrence_frequency_annual,
  irregular: m.budget_recurrence_frequency_irregular,
  monthly: m.budget_recurrence_frequency_monthly,
  quarterly: m.budget_recurrence_frequency_quarterly,
  weekly: m.budget_recurrence_frequency_weekly,
} satisfies Record<RecurrenceFrequency, () => string>;

const CONFIDENCES = {
  confirmed: m.budget_recurrence_confidence_confirmed,
  likely: m.budget_recurrence_confidence_likely,
  pattern: m.budget_recurrence_confidence_pattern,
} satisfies Record<RecurrenceConfidence, () => string>;

const KIND_TABS = {
  behavioral: m.budget_recurring_tab_patterns,
  fixed: m.budget_recurring_tab_commitments,
} satisfies Record<RecurrenceKind, (input: { amount: string }) => string>;

const KIND_HINTS = {
  behavioral: m.budget_recurring_section_behavioral_hint,
  fixed: m.budget_recurring_section_fixed_hint,
} satisfies Record<RecurrenceKind, () => string>;

const NONE_OF_KIND = {
  behavioral: m.budget_recurring_section_empty_behavioral,
  fixed: m.budget_recurring_section_empty_fixed,
} satisfies Record<RecurrenceKind, () => string>;

export const frequencyLabel = (frequency: RecurrenceFrequency): string =>
  FREQUENCIES[frequency]();

export const confidenceLabel = (confidence: RecurrenceConfidence): string =>
  CONFIDENCES[confidence]();

export const kindTabLabel = (kind: RecurrenceKind, amount: string): string =>
  KIND_TABS[kind]({ amount });

export const kindHint = (kind: RecurrenceKind): string => KIND_HINTS[kind]();

export const noneOfKindLabel = (kind: RecurrenceKind): string =>
  NONE_OF_KIND[kind]();
