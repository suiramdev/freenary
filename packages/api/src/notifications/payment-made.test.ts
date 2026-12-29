import { beforeAll, describe, expect, it } from "bun:test";
import { randomUUID } from "node:crypto";

import prisma from "@freenary/db";
import { startTestDatabase } from "@freenary/db/testing";
import { utcDateFromPlainDate } from "@freenary/domain/temporal";
import { Temporal } from "temporal-polyfill";

import { paymentSummaryOf } from "../routers/notifications";
import {
  budgetLeftFor,
  notifiedPendingPayments,
  notifyPaymentMade,
  splitReplacedPending,
} from "./payment-made";
import type { PaymentRun } from "./payment-made";
import { NOTIFICATION_TYPES } from "./types";

beforeAll(async () => {
  await startTestDatabase();
});

const TODAY = Temporal.Now.plainDateISO("UTC");

interface PaymentFixture {
  amount: number;
  category?: string;
  date?: Temporal.PlainDate;
  exclusion?: "MERCHANT" | "TRANSACTION";
  isInternalTransfer?: boolean;
  providerTransactionId?: string;
  status?: string;
}

const addPayments = (accountId: string, transactions: PaymentFixture[]) =>
  prisma.transaction.createMany({
    data: transactions.map(({ category, date, ...transaction }, index) => ({
      ...transaction,
      accountId,
      counterpartyName: `Shop ${transaction.amount}`,
      currency: "EUR",
      date: utcDateFromPlainDate(date ?? TODAY),
      description: `CARD ${index}`,
      resolvedCategory: category ?? null,
    })),
  });

const memberWith = async (
  transactions: PaymentFixture[],
  {
    accountExcluded = false,
    budgetLines = [] as { amount: number; categorySlug: string }[],
    optedIn = true,
  } = {}
) => {
  const userId = `payment-${randomUUID()}`;

  await prisma.user.create({
    data: {
      email: `${userId}@example.test`,
      enabledNotifications: optedIn ? [NOTIFICATION_TYPES.paymentMade] : [],
      firstName: "Pat",
      id: userId,
      reportingCurrency: "EUR",
    },
  });

  if (budgetLines.length > 0) {
    await prisma.budgetLine.createMany({
      data: budgetLines.map((line) => ({ ...line, userId })),
    });
  }

  const connection = await prisma.bankConnection.create({
    data: {
      accounts: {
        create: {
          currency: "EUR",
          excluded: accountExcluded,
          name: "Main account",
          providerAccountId: `checking-${userId}`,
        },
      },
      institutionId: "mock-bank",
      institutionName: "Mock Bank",
      provider: "mock",
      providerSessionId: userId,
      userId,
    },
    select: { accounts: { select: { id: true } }, id: true },
  });

  const accountId = connection.accounts[0]?.id ?? "";

  await addPayments(accountId, transactions);

  return { accountId, connectionId: connection.id, userId };
};

const runFrom = (overrides: Partial<PaymentRun> = {}): PaymentRun => ({
  firstSyncConnectionIds: [],
  importedSince: Temporal.Now.instant().subtract({ minutes: 1 }),
  notifiedPending: [],
  ...overrides,
});

const linkedPayments = async (notificationId: string | null) => {
  const links = await prisma.notificationTransaction.findMany({
    select: {
      budgetCategory: true,
      budgetLeftMinor: true,
      transaction: { select: { amount: true } },
    },
    where: { notificationId: notificationId ?? "" },
  });

  return links
    .map((link) => ({
      amount: link.transaction.amount,
      budgetCategory: link.budgetCategory,
      budgetLeftMinor: link.budgetLeftMinor,
    }))
    .toSorted((a, b) => a.amount - b.amount);
};

const linkedAmounts = async (notificationId: string | null) => {
  const links = await linkedPayments(notificationId);

  return links.map((link) => link.amount);
};

describe("notifyPaymentMade", () => {
  it("raises nothing until the member turns the alert on", async () => {
    const { userId } = await memberWith([{ amount: -4250 }], {
      optedIn: false,
    });

    expect(await notifyPaymentMade(userId, runFrom())).toBeNull();
  });

  it("groups the new outgoing payments, leaving out transfers and exclusions", async () => {
    const { userId } = await memberWith([
      { amount: -4250 },
      { amount: -1200 },
      { amount: 245_000 },
      { amount: -80_000, isInternalTransfer: true },
      { amount: -3000, exclusion: "TRANSACTION" },
      { amount: -3500, exclusion: "MERCHANT" },
    ]);

    const id = await notifyPaymentMade(userId, runFrom());

    expect(await linkedAmounts(id)).toEqual([-4250, -1200]);
  });

  it("leaves out an excluded account, a first sync and old payments", async () => {
    const excluded = await memberWith([{ amount: -4250 }], {
      accountExcluded: true,
    });

    const firstSync = await memberWith([{ amount: -4250 }]);
    const old = await memberWith([
      { amount: -4250, date: TODAY.subtract({ days: 30 }) },
    ]);

    expect(await notifyPaymentMade(excluded.userId, runFrom())).toBeNull();
    expect(
      await notifyPaymentMade(
        firstSync.userId,
        runFrom({ firstSyncConnectionIds: [firstSync.connectionId] })
      )
    ).toBeNull();

    expect(await notifyPaymentMade(old.userId, runFrom())).toBeNull();
  });

  it("raises a payment once, however many syncs follow", async () => {
    const { userId } = await memberWith([{ amount: -4250 }]);

    expect(await notifyPaymentMade(userId, runFrom())).not.toBeNull();
    expect(await notifyPaymentMade(userId, runFrom())).toBeNull();
  });

  it("stores the budget left on the payment's line, or on the whole month", async () => {
    const { userId } = await memberWith(
      [
        { amount: -4250, category: "groceries" },
        { amount: -18_000, category: "groceries" },
        { amount: -2000, category: "restaurants" },
      ],
      {
        budgetLines: [
          { amount: 20_000, categorySlug: "groceries" },
          { amount: 10_000, categorySlug: "transport" },
        ],
      }
    );

    const id = await notifyPaymentMade(userId, runFrom());

    expect(await linkedPayments(id)).toEqual([
      { amount: -18_000, budgetCategory: "groceries", budgetLeftMinor: -2250 },
      { amount: -4250, budgetCategory: "groceries", budgetLeftMinor: -2250 },
      { amount: -2000, budgetCategory: null, budgetLeftMinor: 5750 },
    ]);
  });

  it("does not raise a booked payment again when it replaces a notified pending one", async () => {
    const { accountId, userId } = await memberWith([
      { amount: -4250, providerTransactionId: "pending-1", status: "PDNG" },
    ]);

    const first = await notifyPaymentMade(userId, runFrom());
    const notifiedPending = await notifiedPendingPayments(userId);

    await prisma.transaction.deleteMany({
      where: { accountId, providerTransactionId: "pending-1" },
    });

    await addPayments(accountId, [
      { amount: -4250, providerTransactionId: "booked-1", status: "BOOK" },
    ]);

    expect(
      await notifyPaymentMade(userId, runFrom({ notifiedPending }))
    ).toBeNull();

    expect(await linkedAmounts(first)).toEqual([-4250]);
  });
});

describe("budgetLeftFor", () => {
  const rows = [
    { actual: 4250, category: "groceries" as const, planned: 20_000 },
    { actual: 1200, category: "restaurants" as const, planned: 0 },
  ];

  it("uses the payment's own line when it has one", () => {
    expect(budgetLeftFor(rows, true, "groceries", "EUR")).toEqual({
      budgetCategory: "groceries",
      budgetCurrency: "EUR",
      budgetLeftMinor: 15_750,
    });
  });

  it("falls back to the whole monthly budget, and to nothing without a plan", () => {
    expect(budgetLeftFor(rows, true, "restaurants", "EUR")).toEqual({
      budgetCategory: null,
      budgetCurrency: "EUR",
      budgetLeftMinor: 14_550,
    });

    expect(budgetLeftFor(rows, false, "groceries", "EUR")).toEqual({
      budgetCategory: null,
      budgetCurrency: null,
      budgetLeftMinor: null,
    });
  });
});

describe("splitReplacedPending", () => {
  const notified = {
    accountId: "account",
    amount: -4250,
    budgetCategory: "groceries",
    budgetCurrency: "EUR",
    budgetLeftMinor: 15_750,
    notificationId: "notification",
    transactionId: "pending",
  };

  it("matches a booked payment to the pending one it replaces, once", () => {
    const { fresh, reattached } = splitReplacedPending(
      [
        { accountId: "account", amount: -4250, id: "booked", status: "BOOK" },
        { accountId: "account", amount: -4250, id: "again", status: "BOOK" },
      ],
      [notified]
    );

    expect(reattached.map((payment) => payment.id)).toEqual(["booked"]);
    expect(fresh.map((payment) => payment.id)).toEqual(["again"]);
  });

  it("never matches a pending payment", () => {
    const { fresh } = splitReplacedPending(
      [{ accountId: "account", amount: -4250, id: "new", status: "PDNG" }],
      [notified]
    );

    expect(fresh.map((payment) => payment.id)).toEqual(["new"]);
  });
});

const GROCERIES_LEFT = { category: "groceries", left: 15_750 };

const paymentLink = (
  amount: number,
  budget: { category: string | null; left: number | null } = GROCERIES_LEFT,
  currency = "EUR"
) => ({
  budgetCategory: budget.category,
  budgetCurrency: budget.left === null ? null : "EUR",
  budgetLeftMinor: budget.left,
  transaction: {
    amount,
    counterpartyName: "Carrefour",
    currency,
    description: "CB CARREFOUR",
    id: `tx-${amount}`,
  },
});

describe("paymentSummaryOf", () => {
  it("names the merchant, amount and budget left of a single payment", () => {
    expect(paymentSummaryOf([paymentLink(-4250)])).toEqual({
      amount: 4250,
      budgets: [{ category: "groceries", currency: "EUR", leftMinor: 15_750 }],
      currency: "EUR",
      merchant: "Carrefour",
      transactionId: "tx--4250",
    });
  });

  it("totals several payments and lists each budget line once", () => {
    const summary = paymentSummaryOf([
      paymentLink(-100),
      paymentLink(-200),
      paymentLink(-300, { category: null, left: -1200 }),
    ]);

    expect(summary.amount).toBe(600);
    expect(summary.merchant).toBeNull();
    expect(summary.budgets).toEqual([
      { category: "groceries", currency: "EUR", leftMinor: 15_750 },
      { category: null, currency: "EUR", leftMinor: -1200 },
    ]);
  });

  it("has no total across currencies and no budget without a plan", () => {
    const summary = paymentSummaryOf([
      paymentLink(-100, { category: null, left: null }),
      paymentLink(-200, { category: null, left: null }, "USD"),
    ]);

    expect(summary.amount).toBeNull();
    expect(summary.budgets).toEqual([]);
  });
});
