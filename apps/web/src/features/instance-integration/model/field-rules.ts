import { isBackgroundSyncMinutes } from "@freenary/env/background-sync";
import type { BackgroundSyncSettingKey } from "@freenary/env/background-sync";

const URL_SCHEME = /^https?:\/\//iu;

export type FieldProblem =
  | "domain-has-scheme"
  | "empty"
  | "enable-banking-background-sync-minutes"
  | "powens-background-sync-minutes";

const minutesProblem = (
  key: BackgroundSyncSettingKey,
  value: string,
  problem: FieldProblem
): FieldProblem | null =>
  isBackgroundSyncMinutes(key, Number(value.trim())) ? null : problem;

const FIELD_RULES: Readonly<
  Record<string, (value: string) => FieldProblem | null>
> = {
  ENABLE_BANKING_BACKGROUND_SYNC_MINUTES: (value) =>
    minutesProblem(
      "ENABLE_BANKING_BACKGROUND_SYNC_MINUTES",
      value,
      "enable-banking-background-sync-minutes"
    ),
  POWENS_BACKGROUND_SYNC_MINUTES: (value) =>
    minutesProblem(
      "POWENS_BACKGROUND_SYNC_MINUTES",
      value,
      "powens-background-sync-minutes"
    ),
  POWENS_DOMAIN: (value) =>
    URL_SCHEME.test(value.trim()) ? "domain-has-scheme" : null,
};

export const fieldProblem = (key: string, value: string): FieldProblem | null =>
  FIELD_RULES[key]?.(value) ?? null;
