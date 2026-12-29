export const BANK_CONNECTION_RETURN_TARGETS = [
  "mobile",
  "onboarding",
  "settings",
] as const;

export type BankConnectionReturnTarget =
  (typeof BANK_CONNECTION_RETURN_TARGETS)[number];
