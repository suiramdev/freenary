import { Temporal } from "temporal-polyfill";

import { accountKindOf } from "./home-hero";
import type { PortfolioAccount } from "./portfolio-account";

export const PROJECTION_MONTHS = 6;

const INVESTMENT_SWING = 0.05;

export interface ProjectionInput {
  history: { balanceMinor: number; date: string }[];
  investedMinor: number;
  monthlyNet: number[];
  netWorthMinor: number;
  today: Temporal.PlainDate;
}

export interface ProjectionRow {
  date: Temporal.PlainDate;
  lowerMinor: number;
  upperMinor: number;
  valueMinor: number;
}

export interface Projection {
  monthlySavingMinor: number;
  projectedMinor: number;
  rows: ProjectionRow[];
  todayIndex: number;
}

export const averageMonthlySaving = (monthlyNet: number[]): number =>
  monthlyNet.length === 0
    ? 0
    : Math.round(
        monthlyNet.reduce((sum, value) => sum + value, 0) / monthlyNet.length
      );

export const investedMinorOf = (
  accounts: readonly PortfolioAccount[]
): number =>
  accounts
    .filter(
      (account) => !account.excluded && accountKindOf(account) === "invest"
    )
    .reduce(
      (sum, { balanceMinor, balances }) =>
        sum +
        (balances.length === 0
          ? (balanceMinor ?? 0)
          : balances.reduce(
              (total, held) => total + (held.convertedBalanceMinor ?? 0),
              0
            )),
      0
    );

export const projectNetWorth = ({
  history,
  investedMinor,
  monthlyNet,
  netWorthMinor,
  today,
}: ProjectionInput): Projection => {
  const monthlySavingMinor = averageMonthlySaving(monthlyNet);
  const swing = Math.round(Math.abs(investedMinor) * INVESTMENT_SWING);
  const past = history.flatMap((point) => {
    const date = Temporal.PlainDate.from(point.date);

    return Temporal.PlainDate.compare(date, today) < 0
      ? [
          {
            date,
            lowerMinor: point.balanceMinor,
            upperMinor: point.balanceMinor,
            valueMinor: point.balanceMinor,
          },
        ]
      : [];
  });

  const future = Array.from({ length: PROJECTION_MONTHS + 1 }, (_, month) => {
    const valueMinor = netWorthMinor + monthlySavingMinor * month;
    const spread = month === 0 ? 0 : swing;

    return {
      date: today.add({ months: month }),
      lowerMinor: valueMinor - spread,
      upperMinor: valueMinor + spread,
      valueMinor,
    };
  });

  return {
    monthlySavingMinor,
    projectedMinor: netWorthMinor + monthlySavingMinor * PROJECTION_MONTHS,
    rows: [...past, ...future],
    todayIndex: past.length,
  };
};
