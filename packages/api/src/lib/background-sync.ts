import prisma from "@freenary/db";
import type { Prisma } from "@freenary/db";
import { dateFromInstant } from "@freenary/domain/temporal";
import { Data, Effect } from "effect";
import { Temporal } from "temporal-polyfill";

import { listProviders } from "../providers/registry";
import type { BankingProvider } from "../providers/types";
import { background } from "./background";
import type { Background } from "./background";
import { startAccountSync } from "./bank-sync";
import { sequentially } from "./sequentially";

export const BACKGROUND_SYNC_TICK = "5 minutes";

export const MAX_SYNCS_STARTED_PER_TICK = 20;

const MAX_CONNECTIONS_READ_PER_TICK = 100;

type ScheduledProvider = Pick<
  BankingProvider,
  "backgroundSyncMinutes" | "id" | "isConfigured"
>;

const untouchedSince = (
  since: Temporal.Instant
): Prisma.BankConnectionWhereInput["AND"] => {
  const cutoff = dateFromInstant(since);

  return [
    { OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lte: cutoff } }] },
    {
      OR: [
        { backgroundSyncedAt: null },
        { backgroundSyncedAt: { lte: cutoff } },
      ],
    },
  ];
};

export const dueConnectionsWhere = (
  providers: readonly ScheduledProvider[],
  now: Temporal.Instant
): Prisma.BankConnectionWhereInput | null => {
  const scheduled = providers.flatMap((provider) => {
    const minutes = provider.backgroundSyncMinutes?.() ?? 0;

    if (minutes <= 0 || !provider.isConfigured()) {
      return [];
    }

    return [
      {
        AND: untouchedSince(now.subtract({ minutes })),
        provider: provider.id,
      },
    ];
  });

  return scheduled.length === 0 ? null : { OR: scheduled, status: "ACTIVE" };
};

class BackgroundSyncFailed extends Data.TaggedError("BackgroundSyncFailed")<{
  readonly cause: unknown;
}> {}

export const startDueSyncs = async (
  jobs: Background = background,
  providers: readonly ScheduledProvider[] = listProviders(),
  now: Temporal.Instant = Temporal.Now.instant()
): Promise<number> => {
  const where = dueConnectionsWhere(providers, now);

  if (where === null) {
    return 0;
  }

  const due = await prisma.bankConnection.findMany({
    orderBy: [
      { backgroundSyncedAt: { nulls: "first", sort: "asc" } },
      { lastSyncedAt: { nulls: "first", sort: "asc" } },
    ],
    select: { id: true, userId: true },
    take: MAX_CONNECTIONS_READ_PER_TICK,
    where,
  });

  let started = 0;

  await sequentially(due, async (connection) => {
    if (started >= MAX_SYNCS_STARTED_PER_TICK || jobs.isClosing()) {
      return;
    }

    const claimedAt = await startAccountSync(
      connection.userId,
      { connectionId: connection.id, force: false },
      jobs
    );

    if (claimedAt === null) {
      return;
    }

    started += 1;

    await prisma.bankConnection.update({
      data: { backgroundSyncedAt: dateFromInstant(now) },
      where: { id: connection.id },
    });
  });

  return started;
};

export const backgroundSyncTick = Effect.tryPromise({
  catch: (cause) => new BackgroundSyncFailed({ cause }),
  try: () => startDueSyncs(),
}).pipe(
  Effect.catchTag("BackgroundSyncFailed", (failure) =>
    Effect.logWarning("Starting the background bank syncs failed", failure)
  )
);

export const backgroundSync = {
  start: (): void => {
    background.repeat(backgroundSyncTick, BACKGROUND_SYNC_TICK);
  },
};
