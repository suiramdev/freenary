import { accountTotalOf } from "@freenary/app-model/portfolio-account";
import type { PortfolioAccount } from "@freenary/app-model/portfolio-account";

import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

type AccountType = PortfolioAccount["type"];

export const ACCOUNT_TYPE_LABELS = {
  BROKERAGE: m.home_account_type_brokerage,
  CARD: m.home_account_type_card,
  CEL: m.home_account_type_cel,
  CHECKING: m.home_account_type_checking,
  CROWDLENDING: m.home_account_type_crowdlending,
  EMPLOYEE_SAVINGS: m.home_account_type_employee_savings,
  LDDS: m.home_account_type_ldds,
  LEP: m.home_account_type_lep,
  LIFE_INSURANCE: m.home_account_type_life_insurance,
  LIVRET_A: m.home_account_type_livret_a,
  LOAN: m.home_account_type_loan,
  PEA: m.home_account_type_pea,
  PEL: m.home_account_type_pel,
  REAL_ESTATE: m.home_account_type_real_estate,
  RETIREMENT: m.home_account_type_retirement,
  SAVINGS: m.home_account_type_savings,
  TERM_DEPOSIT: m.home_account_type_term_deposit,
  UNKNOWN: m.home_account_type_unknown,
} satisfies Record<AccountType, () => string>;

export const institutionLabel = (account: PortfolioAccount): string =>
  account.isManual ? m.manual_account_institution() : account.institutionName;

export const accountName = (account: PortfolioAccount): string =>
  account.name ?? ACCOUNT_TYPE_LABELS[account.type]();

export type AccountHeadline =
  | { kind: "none" }
  | { amount: string; kind: "single" }
  | {
      amount: string;
      currencyCount: number;
      isEstimate: boolean;
      kind: "several";
    };

export const accountHeadlineOf = (
  account: PortfolioAccount,
  reportingCurrency: string
): AccountHeadline => {
  const total = accountTotalOf(account, reportingCurrency);

  if (total === null) {
    return { kind: "none" };
  }

  const { balanceMinor, currency, currencyCount, isEstimate } = total;
  const amount = formatCurrency(balanceMinor, currency);

  return currencyCount === 1
    ? { amount, kind: "single" }
    : { amount, currencyCount, isEstimate, kind: "several" };
};

export const formatAccountBalances = (
  account: PortfolioAccount,
  reportingCurrency: string
): string | null => {
  const headline = accountHeadlineOf(account, reportingCurrency);

  if (headline.kind === "none") {
    return null;
  }

  if (headline.kind === "single") {
    return headline.amount;
  }

  return m.account_balance_several({
    amount: headline.isEstimate ? `≈ ${headline.amount}` : headline.amount,
    count: headline.currencyCount,
  });
};
