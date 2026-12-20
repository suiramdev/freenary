import { beforeAll, describe, expect, it } from "bun:test";
import { randomUUID } from "node:crypto";

import prisma from "@freenary/db";
import { startTestDatabase } from "@freenary/db/testing";
import { ORPCError } from "@orpc/client";
import { createRouterClient } from "@orpc/server";

import { contextOf } from "../testing";
import { appRouter } from "./index";

beforeAll(async () => {
  await startTestDatabase();
});

const memberWithSettings = async () => {
  const id = `member-${randomUUID()}`;

  await prisma.user.create({
    data: { email: `${id}@example.test`, firstName: "Ada", id },
  });

  return {
    id,
    settings: createRouterClient(appRouter, { context: contextOf(id) })
      .settings,
  };
};

const customIdOf = (key: string) => key.slice(key.indexOf(":") + 1);

const category = (label: string) => ({
  color: "blue" as const,
  icon: "BankIcon" as const,
  label,
  parentKey: null,
});

describe("settings custom categories under concurrent requests", () => {
  it("refuses the second of two concurrent creates with the same name as a conflict", async () => {
    const { id, settings } = await memberWithSettings();

    const results = await Promise.allSettled([
      settings.createCustomCategory(category("Pets")),
      settings.createCustomCategory(category("pets")),
    ]);

    const refused = results.flatMap((settled) =>
      settled.status === "rejected" ? [settled.reason] : []
    );

    expect(refused).toHaveLength(1);
    expect(refused[0]).toBeInstanceOf(ORPCError);
    expect((refused[0] as ORPCError<string, unknown>).code).toBe("CONFLICT");
    expect(await prisma.customCategory.count({ where: { userId: id } })).toBe(
      1
    );
  });

  it("keeps every sort order distinct when two moves run at once", async () => {
    const { id, settings } = await memberWithSettings();

    await settings.createCustomCategory(category("A"));
    const { key: b } = await settings.createCustomCategory(category("B"));
    const { key: c } = await settings.createCustomCategory(category("C"));

    await Promise.all([
      settings.moveCustomCategory({ direction: "up", id: customIdOf(b) }),
      settings.moveCustomCategory({ direction: "up", id: customIdOf(c) }),
    ]);

    const orders = await prisma.customCategory.findMany({
      select: { sortOrder: true },
      where: { userId: id },
    });

    expect(new Set(orders.map((row) => row.sortOrder)).size).toBe(3);
  });

  it("refuses a budget line whose category was deleted in a concurrent request", async () => {
    const { id, settings } = await memberWithSettings();

    const { key } = await settings.createCustomCategory(category("Garden"));

    const [saved, deleted] = await Promise.allSettled([
      settings.saveBudgetProfile({
        lines: [{ amount: 1000, categoryKey: key, label: "Seeds" }],
      }),
      settings.deleteCustomCategory({ id: customIdOf(key) }),
    ]);

    expect(deleted.status).toBe("fulfilled");
    expect(["BAD_REQUEST", "saved"]).toContain(
      saved.status === "rejected"
        ? (saved.reason as ORPCError<string, unknown>).code
        : "saved"
    );

    expect(
      await prisma.budgetLine.count({
        where: { categoryId: { not: null }, userId: id },
      })
    ).toBe(0);
  });
});
