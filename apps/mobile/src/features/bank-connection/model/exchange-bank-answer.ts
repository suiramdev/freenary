import { Effect } from "effect";

import { awaitSyncOutcome } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { client, orpc, queryClient } from "@/shared/api";

import type { BankCallbackParams } from "../lib/bank-link";

export type BankAnswer =
  | {
      readonly connectionId: string;
      readonly institutionName: string;
      readonly kind: "connected";
      readonly leftOutAccountIds: readonly string[];
    }
  | { readonly kind: "declined" | "failed" | "incomplete" };

const known = new Map<string, Promise<BankAnswer>>();

const followFirstSync = async (startedAt: Date | null): Promise<void> => {
  await Promise.all([
    invalidateBudgetData(),
    queryClient.invalidateQueries({
      queryKey: orpc.budget.getSyncStatus.key(),
    }),
  ]);

  if (startedAt !== null) {
    await awaitSyncOutcome(startedAt);
    await invalidateBudgetData();
  }
};

const exchange = async (
  providerId: string,
  params: BankCallbackParams
): Promise<BankAnswer> => {
  if (params.error) {
    return { kind: "declined" };
  }

  if (!params.state) {
    return { kind: "incomplete" };
  }

  return await Effect.runPromise(
    Effect.tryPromise(() =>
      client.bankConnection.exchangeCode({ params, providerId })
    ).pipe(
      Effect.tap(({ syncStartedAt }) =>
        Effect.sync(() => {
          void followFirstSync(syncStartedAt);
        })
      ),
      Effect.map(({ connectionId, institutionName, leftOutAccountIds }) => ({
        connectionId,
        institutionName,
        kind: "connected" as const,
        leftOutAccountIds,
      })),
      Effect.tapError((failure) =>
        Effect.logWarning("The bank connection was not completed", failure)
      ),
      Effect.orElseSucceed(() => ({ kind: "failed" as const }))
    )
  );
};

export const exchangeBankAnswer = (
  providerId: string,
  params: BankCallbackParams
): Promise<BankAnswer> => {
  const link = `${providerId}?${new URLSearchParams(params)}`;
  const started = known.get(link);

  if (started) {
    return started;
  }

  const answer = exchange(providerId, params);
  known.set(link, answer);

  return answer;
};

export const answersReceived = (): number => known.size;
