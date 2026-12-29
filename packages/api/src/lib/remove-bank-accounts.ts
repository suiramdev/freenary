import prisma from "@freenary/db";
import type { Prisma, TransactionClient } from "@freenary/db";
import { instantFromDate } from "@freenary/domain/temporal";
import { Effect } from "effect";
import { Temporal } from "temporal-polyfill";

import {
  CONFIRMED_PAIR_DATE_TOLERANCE_MS,
  matchInternalTransfersOrFail,
} from "../categorisation/internal-transfer";
import type { TransferStage } from "../categorisation/internal-transfer";
import { startPendingCategorisation } from "../categorisation/run";

const PAIRED_STAGE = "internal-transfer" satisfies TransferStage;

const RELEASED_TRANSFER = {
  exchangeFeeMinor: null,
  isInternalTransfer: false,
  resolutionConfidence: null,
  resolutionStage: null,
  resolvedCategory: null,
} as const satisfies Prisma.TransactionUpdateManyMutationInput;

const PAIRED_LEG = {
  accountId: true,
  amount: true,
  currency: true,
  date: true,
  exchangeFeeMinor: true,
  id: true,
  resolutionConfidence: true,
  resolvedCategory: true,
  transactionDate: true,
} as const satisfies Prisma.TransactionSelect;

interface ReleasedLeg {
  readonly exchangeFeeMinor: number | null;
  readonly id: string;
  readonly resolutionConfidence: number | null;
  readonly resolvedCategory: string | null;
}

interface PairedLeg extends ReleasedLeg {
  readonly accountId: string;
  readonly amount: number;
  readonly currency: string;
  readonly date: Date;
  readonly transactionDate: Date | null;
}

export interface ReleasedTransfers {
  readonly legs: readonly ReleasedLeg[];
  readonly since: Temporal.Instant | null;
}

const NOTHING_RELEASED: ReleasedTransfers = { legs: [], since: null };

const datesOf = (legs: readonly PairedLeg[]): Temporal.Instant[] =>
  legs.flatMap(({ date, transactionDate }) =>
    (transactionDate ? [date, transactionDate] : [date]).map(instantFromDate)
  );

const madeOn = ({ date, transactionDate }: PairedLeg): number =>
  instantFromDate(transactionDate ?? date).epochMilliseconds;

const dayGapOf = (a: PairedLeg, b: PairedLeg): number =>
  Math.min(
    Math.abs(
      instantFromDate(a.date).epochMilliseconds -
        instantFromDate(b.date).epochMilliseconds
    ),
    Math.abs(madeOn(a) - madeOn(b))
  );

const couldPair = (a: PairedLeg, b: PairedLeg): boolean =>
  a.accountId !== b.accountId &&
  a.amount < 0 !== b.amount < 0 &&
  (a.currency !== b.currency || a.amount === -b.amount) &&
  dayGapOf(a, b) <= CONFIRMED_PAIR_DATE_TOLERANCE_MS;

const keptLegsThatCouldPairWith = (
  removedLegs: readonly PairedLeg[],
  keptLegs: readonly PairedLeg[]
): PairedLeg[] => {
  const reached = [...removedLegs];
  let unreached = keptLegs;

  for (const leg of reached) {
    const partners = unreached.filter((kept) => couldPair(leg, kept));

    if (partners.length > 0) {
      unreached = unreached.filter((kept) => !partners.includes(kept));
      reached.push(...partners);
    }
  }

  return reached.slice(removedLegs.length);
};

export const releasePairedTransfers = async (
  db: TransactionClient,
  userId: string,
  removed: Prisma.BankAccountWhereInput
): Promise<ReleasedTransfers> => {
  const removedLegs = await db.transaction.findMany({
    select: PAIRED_LEG,
    where: {
      account: { AND: [removed, { connection: { userId } }] },
      isInternalTransfer: true,
      resolutionStage: PAIRED_STAGE,
    },
  });

  if (removedLegs.length === 0) {
    return NOTHING_RELEASED;
  }

  const keptLegs = await db.transaction.findMany({
    select: PAIRED_LEG,
    where: {
      account: { NOT: removed, connection: { userId } },
      categoryOverride: false,
      isInternalTransfer: true,
      resolutionStage: PAIRED_STAGE,
    },
  });

  const found = keptLegsThatCouldPairWith(removedLegs, keptLegs);

  if (found.length === 0) {
    return NOTHING_RELEASED;
  }

  await db.transaction.updateMany({
    data: RELEASED_TRANSFER,
    where: { id: { in: found.map(({ id }) => id) } },
  });

  const [earliest] = datesOf([...removedLegs, ...found]).toSorted(
    Temporal.Instant.compare
  );

  return {
    legs: found.map(
      ({ exchangeFeeMinor, id, resolutionConfidence, resolvedCategory }) => ({
        exchangeFeeMinor,
        id,
        resolutionConfidence,
        resolvedCategory,
      })
    ),
    since:
      earliest?.subtract({ milliseconds: CONFIRMED_PAIR_DATE_TOLERANCE_MS }) ??
      null,
  };
};

const restoreReleasedTransfers = async (
  legs: readonly ReleasedLeg[]
): Promise<void> => {
  const byState = new Map<string, { ids: string[]; leg: ReleasedLeg }>();

  for (const leg of legs) {
    const key = JSON.stringify([
      leg.exchangeFeeMinor,
      leg.resolutionConfidence,
      leg.resolvedCategory,
    ]);

    const group = byState.get(key) ?? { ids: [], leg };

    group.ids.push(leg.id);
    byState.set(key, group);
  }

  await prisma.$transaction(
    [...byState.values()].map(({ ids, leg }) =>
      prisma.transaction.updateMany({
        data: {
          exchangeFeeMinor: leg.exchangeFeeMinor,
          isInternalTransfer: true,
          resolutionConfidence: leg.resolutionConfidence,
          resolutionStage: PAIRED_STAGE,
          resolvedCategory: leg.resolvedCategory,
        },
        where: {
          categoryOverride: false,
          id: { in: ids },
          isInternalTransfer: false,
          resolvedCategory: null,
        },
      })
    )
  );
};

interface Rematching {
  readonly categorise: typeof startPendingCategorisation;
  readonly match: (
    userId: string,
    since: Temporal.Instant | null
  ) => Promise<number>;
}

export const rematchReleasedTransfersWith =
  ({ categorise, match }: Rematching) =>
  async (userId: string, { legs, since }: ReleasedTransfers): Promise<void> => {
    if (legs.length === 0) {
      return;
    }

    const rematched = await Effect.runPromise(
      Effect.tryPromise(() => match(userId, since)).pipe(
        Effect.matchEffect({
          onFailure: (cause) =>
            Effect.logWarning(
              "[bank-connection] Rematching released transfer legs failed; keeping them as transfers",
              cause
            ).pipe(
              Effect.andThen(
                Effect.tryPromise(() => restoreReleasedTransfers(legs))
              ),
              Effect.catchCause((restoreCause) =>
                Effect.logWarning(
                  "[bank-connection] Restoring released transfer legs failed",
                  restoreCause
                )
              ),
              Effect.as(false)
            ),
          onSuccess: () => Effect.succeed(true),
        })
      )
    );

    if (!rematched) {
      return;
    }

    await Effect.runPromise(
      Effect.tryPromise(() => categorise(userId)).pipe(
        Effect.catchCause((cause) =>
          Effect.logWarning(
            "[bank-connection] Categorising released transfer legs failed",
            cause
          )
        )
      )
    );
  };

export const rematchReleasedTransfers = rematchReleasedTransfersWith({
  categorise: startPendingCategorisation,
  match: (userId, since) => matchInternalTransfersOrFail(userId, since),
});
