import { beforeAll, describe, expect, it } from "bun:test";
import { randomUUID } from "node:crypto";

import prisma from "@freenary/db";
import { startTestDatabase } from "@freenary/db/testing";
import { dateFromInstant } from "@freenary/domain/temporal";
import { Effect } from "effect";
import { Temporal } from "temporal-polyfill";

import type { Background } from "./background";
import { dueConnectionsWhere, startDueSyncs } from "./background-sync";
import { claimSyncRun } from "./sync-progress";

beforeAll(async () => {
  await startTestDatabase();
});

const NOW = Temporal.Now.instant();

const heldJobs = (closing = false) => {
  const started: unknown[] = [];
  const jobs: Background = {
    drain: () => Effect.succeed("settled"),
    isClosing: () => closing,
    repeat: () => {},
    run: (job) => {
      started.push(job);
    },
  };

  return { jobs, started };
};

const unscheduledProvider = () => ({
  id: `provider-${randomUUID()}`,
  isConfigured: () => true,
});

const scheduledProvider = (minutes: number) => ({
  ...unscheduledProvider(),
  backgroundSyncMinutes: () => minutes,
});

const minutesAgo = (minutes: number | null) =>
  minutes === null ? null : dateFromInstant(NOW.subtract({ minutes }));

const connectionOf = async (
  provider: string,
  {
    backgroundSyncedMinutesAgo = null as number | null,
    lastSyncedMinutesAgo = null as number | null,
    status = "ACTIVE" as const as "ACTIVE" | "EXPIRED",
  } = {}
) => {
  const userId = `background-${randomUUID()}`;

  await prisma.user.create({
    data: {
      email: `${userId}@example.test`,
      firstName: "Pat",
      id: userId,
    },
  });

  const connection = await prisma.bankConnection.create({
    data: {
      backgroundSyncedAt: minutesAgo(backgroundSyncedMinutesAgo),
      institutionName: "Mock Bank",
      lastSyncedAt: minutesAgo(lastSyncedMinutesAgo),
      provider,
      providerSessionId: userId,
      status,
      userId,
    },
    select: { id: true },
  });

  return { connectionId: connection.id, userId };
};

const backgroundSyncedAt = async (connectionId: string) => {
  const connection = await prisma.bankConnection.findUniqueOrThrow({
    select: { backgroundSyncedAt: true },
    where: { id: connectionId },
  });

  return connection.backgroundSyncedAt;
};

describe("startDueSyncs", () => {
  it("starts a sync of each connection its provider's interval left untouched", async () => {
    const provider = scheduledProvider(60);
    const due = await connectionOf(provider.id, { lastSyncedMinutesAgo: 90 });
    const fresh = await connectionOf(provider.id, { lastSyncedMinutesAgo: 30 });
    const triedRecently = await connectionOf(provider.id, {
      backgroundSyncedMinutesAgo: 10,
      lastSyncedMinutesAgo: 600,
    });

    const expired = await connectionOf(provider.id, {
      lastSyncedMinutesAgo: 600,
      status: "EXPIRED",
    });

    const { jobs, started } = heldJobs();

    expect(await startDueSyncs(jobs, [provider], NOW)).toBe(1);
    expect(started).toHaveLength(1);
    expect(await backgroundSyncedAt(due.connectionId)).not.toBeNull();
    expect(await backgroundSyncedAt(fresh.connectionId)).toBeNull();
    expect(await backgroundSyncedAt(expired.connectionId)).toBeNull();
    expect(await backgroundSyncedAt(triedRecently.connectionId)).toEqual(
      dateFromInstant(NOW.subtract({ minutes: 10 }))
    );
  });

  it("does not try a connection again before its interval, even when the sync failed", async () => {
    const provider = scheduledProvider(60);

    const { userId } = await connectionOf(provider.id);
    const finishRun = () =>
      prisma.syncRun.update({ data: { phase: "FINISHED" }, where: { userId } });

    expect(await startDueSyncs(heldJobs().jobs, [provider], NOW)).toBe(1);

    await finishRun();

    expect(
      await startDueSyncs(heldJobs().jobs, [provider], NOW.add({ minutes: 30 }))
    ).toBe(0);

    expect(
      await startDueSyncs(heldJobs().jobs, [provider], NOW.add({ minutes: 61 }))
    ).toBe(1);
  });

  it("waits while the member already has a sync or a categorisation running", async () => {
    const provider = scheduledProvider(60);
    const { connectionId, userId } = await connectionOf(provider.id);

    await claimSyncRun(userId, "CATEGORISING");

    expect(await startDueSyncs(heldJobs().jobs, [provider], NOW)).toBe(0);
    expect(await backgroundSyncedAt(connectionId)).toBeNull();
  });

  it("starts nothing for a provider without an interval, turned off, or not configured, nor while closing", async () => {
    const manual = unscheduledProvider();
    const turnedOff = scheduledProvider(0);
    const unconfigured = {
      ...scheduledProvider(60),
      isConfigured: () => false,
    };

    const closing = scheduledProvider(60);

    await connectionOf(manual.id);
    await connectionOf(turnedOff.id);
    await connectionOf(unconfigured.id);
    await connectionOf(closing.id);

    expect(
      dueConnectionsWhere([manual, turnedOff, unconfigured], NOW)
    ).toBeNull();

    expect(
      await startDueSyncs(
        heldJobs().jobs,
        [manual, turnedOff, unconfigured],
        NOW
      )
    ).toBe(0);

    expect(await startDueSyncs(heldJobs(true).jobs, [closing], NOW)).toBe(0);
  });
});
