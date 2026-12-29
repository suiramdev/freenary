import { accountTotalOf } from "@freenary/app-model/portfolio-account";
import type { PortfolioAccount } from "@freenary/app-model/portfolio-account";
import { signedBalanceOf } from "@freenary/domain/account-types";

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

export const accountTypeLabel = (type: AccountType): string =>
  ACCOUNT_TYPE_LABELS[type]();

export const manualTypeLabel = (type: AccountType): string =>
  type === "UNKNOWN" ? m.manual_account_type_other() : accountTypeLabel(type);

export const accountKindLabel = (account: PortfolioAccount): string =>
  account.isManual
    ? manualTypeLabel(account.type)
    : accountTypeLabel(account.type);

export const institutionLabel = (account: PortfolioAccount): string =>
  account.isManual ? m.manual_account_institution() : account.institutionName;

export const accountName = (account: PortfolioAccount): string =>
  account.name ?? accountTypeLabel(account.type);

export const accountBalanceLabel = (
  account: PortfolioAccount,
  reportingCurrency: string
): string | null => {
  const total = accountTotalOf(account, reportingCurrency);

  if (total === null) {
    return null;
  }

  const amount = formatCurrency(
    signedBalanceOf(account.type, total.balanceMinor),
    total.currency
  ).replace("-", "−");

  return total.isEstimate ? `≈ ${amount}` : amount;
};
