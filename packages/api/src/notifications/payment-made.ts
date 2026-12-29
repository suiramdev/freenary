import prisma from "@freenary/db";
import type { Prisma } from "@freenary/db";
import { CASH_FLOW_ACCOUNT_TYPES } from "@freenary/domain/account-types";
import {
  budgetMonthKey,
  budgetMonthOfDay,
  budgetMonthRange,
} from "@freenary/domain/budget-month";
import type { BudgetMonthRule } from "@freenary/domain/budget-month";
import type { SpendingCategory } from "@freenary/domain/taxonomy";
import {
  dateFromInstant,
  instantOfPlainDate,
  plainDateFromUtcDate,
  plainDateOfInstant,
  utcDateFromPlainDate,
} from "@freenary/domain/temporal";
import { Effect } from "effect";
import type { Temporal } from "temporal-polyfill";

import {
  budgetLinesOf,
  budgetVsActualOf,
  userOutgoingByCategory,
} from "../lib/budget-aggregates";
import { countedWholeWhere } from "../lib/counted-transactions";
import { effectiveCategory } from "../lib/transaction-category";
import { userBudgetMonthRule } from "../lib/user-budget-month";
import { userConverter } from "../lib/user-currency";
import { NOTIFICATION_TYPES } from "./types";

const PENDING = "PDNG";

export const RECENT_PAYMENT_DAYS = 7;

export interface BudgetLeft {
  budgetCategory: SpendingCategory | null;
  budgetCurrency: string | null;
  budgetLeftMinor: number | null;
}

export interface BudgetRow {
  actual: number;
  category: SpendingCategory;
  planned: number;
}

export interface NotifiedPendingPayment {
  accountId: string;
  amount: number;
  budgetCategory: string | null;
  budgetCurrency: string | null;
  budgetLeftMinor: number | null;
  notificationId: string;
  transactionId: string;
}

export interface PaymentRun {
  firstSyncConnectionIds: readonly string[];
  importedSince: Temporal.Instant;
  notifiedPending: readonly NotifiedPendingPayment[];
}

const NO_BUDGET: BudgetLeft = {
  budgetCategory: null,
  budgetCurrency: null,
  budgetLeftMinor: null,
};

export const budgetLeftFor = (
  rows: readonly BudgetRow[],
  hasPlan: boolean,
  category: SpendingCategory,
  currency: string
): BudgetLeft => {
  if (!hasPlan) {
    return NO_BUDGET;
  }

  const line = rows.find((row) => row.category === category);

  if (line !== undefined && line.planned > 0) {
    return {
      budgetCategory: category,
      budgetCurrency: currency,
      budgetLeftMinor: line.planned - line.actual,
    };
  }

  const planned = rows.reduce((sum, row) => sum + row.planned, 0);
  const actual = rows.reduce((sum, row) => sum + row.actual, 0);

  return {
    budgetCategory: null,
    budgetCurrency: currency,
    budgetLeftMinor: planned - actual,
  };
};

export const paymentMadeWhere = (
  userId: string,
  { firstSyncConnectionIds, importedSince }: PaymentRun
): Prisma.TransactionWhereInput => ({
  AND: [countedWholeWhere],
  account: {
    connection: { userId },
    connectionId: { notIn: [...firstSyncConnectionIds] },
    excluded: false,
    type: { in: CASH_FLOW_ACCOUNT_TYPES },
  },
  amount: { lt: 0 },
  createdAt: { gte: dateFromInstant(importedSince) },
  date: {
    gte: utcDateFromPlainDate(
      plainDateOfInstant(importedSince).subtract({ days: RECENT_PAYMENT_DAYS })
    ),
  },
  notifications: {
    none: { notification: { type: NOTIFICATION_TYPES.paymentMade } },
  },
});

export const notifiedPendingPayments = async (
  userId: string
): Promise<NotifiedPendingPayment[]> => {
  const links = await prisma.notificationTransaction.findMany({
    select: {
      budgetCategory: true,
      budgetCurrency: true,
      budgetLeftMinor: true,
      notificationId: true,
      transaction: { select: { accountId: true, amount: true, id: true } },
    },
    where: {
      notification: { type: NOTIFICATION_TYPES.paymentMade, userId },
      transaction: { status: PENDING },
    },
  });

  return links.map(({ transaction, ...link }) => ({
    ...link,
    accountId: transaction.accountId,
    amount: transaction.amount,
    transactionId: transaction.id,
  }));
};

const pendingKey = (payment: { accountId: string; amount: number }) =>
  `${payment.accountId}:${payment.amount}`;

interface Candidate {
  accountId: string;
  amount: number;
  id: string;
  status: string;
}

export const splitReplacedPending = <C extends Candidate>(
  candidates: readonly C[],
  replaced: readonly NotifiedPendingPayment[]
): { fresh: C[]; reattached: (NotifiedPendingPayment & { id: string })[] } => {
  const waiting = new Map<string, NotifiedPendingPayment[]>();

  for (const payment of replaced) {
    const key = pendingKey(payment);
    waiting.set(key, [...(waiting.get(key) ?? []), payment]);
  }

  const fresh: C[] = [];
  const reattached: (NotifiedPendingPayment & { id: string })[] = [];

  for (const candidate of candidates) {
    const match =
      candidate.status === PENDING
        ? undefined
        : waiting.get(pendingKey(candidate))?.shift();

    if (match === undefined) {
      fresh.push(candidate);
    } else {
      reattached.push({ ...match, id: candidate.id });
    }
  }

  return { fresh, reattached };
};

const monthBudget = async (
  userId: string,
  day: Temporal.PlainDate,
  rule: BudgetMonthRule
) => {
  const range = budgetMonthRange(budgetMonthOfDay(day, rule), rule);
  const converter = await userConverter(userId, range.from, range.to);
  const [lines, actual] = await Promise.all([
    budgetLinesOf(userId),
    userOutgoingByCategory(
      userId,
      {
        aggregation: "total",
        from: instantOfPlainDate(range.from),
        to: instantOfPlainDate(range.to),
      },
      converter
    ),
  ]);

  const { categories, hasPlan } = budgetVsActualOf(lines, actual.byCategory, {
    aggregation: "total",
    from: utcDateFromPlainDate(range.from),
    to: utcDateFromPlainDate(range.to),
  });

  return { categories, currency: converter.currency, hasPlan };
};

const budgetLeftOfPayments = async (
  userId: string,
  payments: readonly {
    category: string | null;
    day: Temporal.PlainDate;
    id: string;
    resolvedCategory: string | null;
  }[]
): Promise<Map<string, BudgetLeft>> => {
  const rule = await userBudgetMonthRule(userId);
  const monthKeyOf = (day: Temporal.PlainDate) =>
    budgetMonthKey(budgetMonthOfDay(day, rule));

  const dayByMonth = new Map(
    payments.map((payment) => [monthKeyOf(payment.day), payment.day])
  );

  const budgets = new Map(
    await Promise.all(
      [...dayByMonth].map(
        async ([key, day]) =>
          [key, await monthBudget(userId, day, rule)] as const
      )
    )
  );

  return new Map(
    payments.flatMap((payment) => {
      const budget = budgets.get(monthKeyOf(payment.day));

      return budget === undefined
        ? []
        : [
            [
              payment.id,
              budgetLeftFor(
                budget.categories,
                budget.hasPlan,
                effectiveCategory(payment),
                budget.currency
              ),
            ] as const,
          ];
    })
  );
};

const stillStored = async (ids: readonly string[]): Promise<Set<string>> => {
  if (ids.length === 0) {
    return new Set();
  }

  const rows = await prisma.transaction.findMany({
    select: { id: true },
    where: { id: { in: [...ids] } },
  });

  return new Set(rows.map((row) => row.id));
};

export const notifyPaymentMade = async (
  userId: string,
  run: PaymentRun
): Promise<string | null> => {
  const user = await prisma.user.findUnique({
    select: { enabledNotifications: true },
    where: { id: userId },
  });

  if (!user?.enabledNotifications.includes(NOTIFICATION_TYPES.paymentMade)) {
    return null;
  }

  const candidates = await prisma.transaction.findMany({
    orderBy: [{ date: "asc" }, { id: "asc" }],
    select: {
      accountId: true,
      amount: true,
      category: true,
      date: true,
      id: true,
      resolvedCategory: true,
      status: true,
    },
    where: paymentMadeWhere(userId, run),
  });

  const kept = await stillStored(
    run.notifiedPending.map((payment) => payment.transactionId)
  );

  const { fresh, reattached } = splitReplacedPending(
    candidates,
    run.notifiedPending.filter((payment) => !kept.has(payment.transactionId))
  );

  if (reattached.length > 0) {
    await prisma.notificationTransaction.createMany({
      data: reattached.map((payment) => ({
        budgetCategory: payment.budgetCategory,
        budgetCurrency: payment.budgetCurrency,
        budgetLeftMinor: payment.budgetLeftMinor,
        notificationId: payment.notificationId,
        transactionId: payment.id,
      })),
      skipDuplicates: true,
    });
  }

  if (fresh.length === 0) {
    return null;
  }

  const left = await budgetLeftOfPayments(
    userId,
    fresh.map(({ date, ...payment }) => ({
      ...payment,
      day: plainDateFromUtcDate(date),
    }))
  );

  const notification = await prisma.notification.create({
    data: {
      transactions: {
        create: fresh.map(({ id }) => ({
          ...(left.get(id) ?? NO_BUDGET),
          transactionId: id,
        })),
      },
      type: NOTIFICATION_TYPES.paymentMade,
      userId,
    },
    select: { id: true },
  });

  return notification.id;
};

export const raisePaymentMade = (
  userId: string,
  run: PaymentRun
): Effect.Effect<void> =>
  Effect.tryPromise(() => notifyPaymentMade(userId, run)).pipe(
    Effect.matchEffect({
      onFailure: (cause) =>
        Effect.logWarning(
          "Raising the payment made notification failed",
          cause
        ),
      onSuccess: () => Effect.void,
    })
  );
