import type { AppRouter } from "@freenary/api/routers/index";
import type { InferRouterOutputs } from "@orpc/server";

export type PortfolioAccount =
  InferRouterOutputs<AppRouter>["portfolio"]["getOverview"]["accounts"][number];

export interface HeldBalance {
  balanceMinor: number;
  convertedBalanceMinor: number | null;
  currency: string;
}

export const heldBalancesOf = (account: PortfolioAccount): HeldBalance[] => {
  if (account.balances.length > 0) {
    return account.balances;
  }

  return account.balanceMinor === null || account.currency === null
    ? []
    : [
        {
          balanceMinor: account.balanceMinor,
          convertedBalanceMinor: null,
          currency: account.currency,
        },
      ];
};

export interface AccountTotal {
  balanceMinor: number;
  currency: string;
  currencyCount: number;
  isEstimate: boolean;
}

export const accountTotalOf = (
  account: PortfolioAccount,
  reportingCurrency: string
): AccountTotal | null => {
  const held = heldBalancesOf(account);
  const [first] = held;

  if (!first) {
    return null;
  }

  const converted = held.flatMap((balance) =>
    balance.convertedBalanceMinor === null
      ? []
      : [balance.convertedBalanceMinor]
  );

  if (held.length === 1 || converted.length < held.length) {
    return {
      balanceMinor: first.balanceMinor,
      currency: first.currency,
      currencyCount: held.length,
      isEstimate: false,
    };
  }

  return {
    balanceMinor: converted.reduce((sum, balance) => sum + balance, 0),
    currency: reportingCurrency,
    currencyCount: held.length,
    isEstimate: held.some((balance) => balance.currency !== reportingCurrency),
  };
};
