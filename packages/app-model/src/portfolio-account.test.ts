import { describe, expect, it } from "bun:test";

import { accountTotalOf } from "./portfolio-account";
import type { PortfolioAccount } from "./portfolio-account";

const account = (balances: PortfolioAccount["balances"]): PortfolioAccount => ({
  balanceMinor: null,
  balances,
  bankName: "Checking",
  currency: null,
  customName: null,
  excluded: false,
  exclusionReason: null,
  id: "account",
  institutionName: "Mock Bank",
  isManual: false,
  name: "Checking",
  type: "CHECKING",
});

const euros = {
  balanceMinor: 1000,
  convertedBalanceMinor: 1000,
  currency: "EUR",
};

const dollars = {
  balanceMinor: 1200,
  convertedBalanceMinor: 1100,
  currency: "USD",
};

describe("accountTotalOf", () => {
  it("keeps the currency of an account that holds one", () => {
    expect(accountTotalOf(account([dollars]), "EUR")).toEqual({
      balanceMinor: 1200,
      currency: "USD",
      currencyCount: 1,
      isEstimate: false,
    });
  });

  it("adds several currencies up in the reporting currency", () => {
    expect(accountTotalOf(account([euros, dollars]), "EUR")).toEqual({
      balanceMinor: 2100,
      currency: "EUR",
      currencyCount: 2,
      isEstimate: true,
    });
  });

  it("shows the first balance when a rate is missing", () => {
    const unconverted = { ...dollars, convertedBalanceMinor: null };

    expect(accountTotalOf(account([euros, unconverted]), "EUR")).toEqual({
      balanceMinor: 1000,
      currency: "EUR",
      currencyCount: 2,
      isEstimate: false,
    });
  });

  it("has no total without a balance", () => {
    expect(accountTotalOf(account([]), "EUR")).toBeNull();
  });
});
