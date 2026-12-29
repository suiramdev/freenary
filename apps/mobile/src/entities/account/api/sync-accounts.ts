import { Effect } from "effect";

import { client } from "@/shared/api";

export const SYNC_POLL_INTERVAL_MS = 1500;

interface SyncAccountsInput {
  connectionId?: string;
  force?: boolean;
}

type SyncStart = NonNullable<
  Awaited<ReturnType<typeof client.budget.syncAccounts>>["startedAt"]
>;

export const awaitSyncOutcome = async (startedAt: SyncStart) => {
  const outcome = await Effect.runPromise(
    Effect.promise(() => client.budget.getSyncOutcome({ startedAt })).pipe(
      Effect.delay(SYNC_POLL_INTERVAL_MS),
      Effect.repeat({ until: (ended) => ended !== null })
    )
  );

  if (outcome === null) {
    throw new Error("The sync outcome never arrived");
  }

  return outcome;
};

export const syncAccountsToEnd = async (input: SyncAccountsInput) => {
  const { startedAt } = await client.budget.syncAccounts(input);

  if (startedAt === null) {
    return { categorised: 0, failures: [], started: false, success: true };
  }

  return { ...(await awaitSyncOutcome(startedAt)), started: true };
};
