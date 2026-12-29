export const PROVIDER_ACCOUNT_TYPES = [
  "CHECKING",
  "CARD",
  "SAVINGS",
  "LIVRET_A",
  "LDDS",
  "LEP",
  "CEL",
  "PEL",
  "TERM_DEPOSIT",
  "BROKERAGE",
  "PEA",
  "LIFE_INSURANCE",
  "RETIREMENT",
  "EMPLOYEE_SAVINGS",
  "REAL_ESTATE",
  "CROWDLENDING",
  "LOAN",
  "UNKNOWN",
] as const;

export type ProviderAccountType = (typeof PROVIDER_ACCOUNT_TYPES)[number];
