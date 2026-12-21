import type { NotificationEntry } from "@/features/notifications/model/notification-groups";

const MINUTE = 60_000;

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * MINUTE).toISOString();

export const toCheck: NotificationEntry = {
  count: 3,
  createdAt: minutesAgo(5),
  id: "to-check",
  income: null,
  isRead: false,
  payment: null,
  type: "transactions_to_check",
};

export const salary: NotificationEntry = {
  count: 1,
  createdAt: minutesAgo(90),
  id: "salary",
  income: {
    accountName: "Compte courant",
    amount: 320_000,
    currency: "EUR",
    payer: "ACME SAS",
    transactionId: "salary-transaction",
  },
  isRead: false,
  payment: null,
  type: "income_received",
};

export const refund: NotificationEntry = {
  count: 1,
  createdAt: minutesAgo(60 * 26),
  id: "refund",
  income: {
    accountName: "Compte courant",
    amount: 4990,
    currency: "EUR",
    payer: "SNCF",
    transactionId: "refund-transaction",
  },
  isRead: true,
  payment: null,
  type: "income_received",
};

export const olderIncome: NotificationEntry = {
  ...refund,
  createdAt: minutesAgo(60 * 50),
  id: "older-income",
  income: {
    accountName: "Compte courant",
    amount: 12_000,
    currency: "EUR",
    payer: "Malt",
    transactionId: "malt",
  },
};

export const groceries: NotificationEntry = {
  count: 1,
  createdAt: minutesAgo(3),
  id: "groceries",
  income: null,
  isRead: false,
  payment: {
    amount: 4250,
    budgets: [{ category: "groceries", currency: "EUR", leftMinor: 15_750 }],
    currency: "EUR",
    merchant: "Carrefour",
    transactionId: "groceries-transaction",
  },
  type: "payment_made",
};

export const overBudget: NotificationEntry = {
  ...groceries,
  id: "over-budget",
  payment: {
    amount: 6400,
    budgets: [{ category: null, currency: "EUR", leftMinor: -1200 }],
    currency: "EUR",
    merchant: "SNCF",
    transactionId: "sncf-transaction",
  },
};

export const severalPayments: NotificationEntry = {
  count: 3,
  createdAt: minutesAgo(20),
  id: "several-payments",
  income: null,
  isRead: false,
  payment: {
    amount: 8740,
    budgets: [
      { category: "groceries", currency: "EUR", leftMinor: 11_260 },
      { category: "restaurants", currency: "EUR", leftMinor: -1200 },
    ],
    currency: "EUR",
    merchant: null,
    transactionId: null,
  },
  type: "payment_made",
};

export const paymentWithoutBudget: NotificationEntry = {
  ...groceries,
  id: "payment-without-budget",
  payment: {
    amount: 4250,
    budgets: [],
    currency: "EUR",
    merchant: "Carrefour",
    transactionId: "groceries-transaction",
  },
};

export const notifications = [groceries, toCheck, salary, refund, olderIncome];
