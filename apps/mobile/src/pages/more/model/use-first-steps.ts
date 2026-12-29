import { useQuery } from "@tanstack/react-query";

import {
  accountQueryOptions,
  passkeyCountQueryOptions,
} from "@/entities/session";
import { orpc } from "@/shared/api";

const INLINE = { errorShownInline: true };

export type FirstStep = "bank" | "budget" | "protection";

const FIRST_STEPS = [
  "bank",
  "budget",
  "protection",
] as const satisfies readonly FirstStep[];

export const useFirstSteps = (): {
  readonly doneCount: number;
  readonly remaining: readonly FirstStep[];
  readonly total: number;
} | null => {
  const { data: account } = useQuery(accountQueryOptions());
  const { data: passkeyCount } = useQuery(passkeyCountQueryOptions());
  const { data: banks } = useQuery({
    ...orpc.bankConnection.listConnections.queryOptions(),
    meta: INLINE,
  });

  const { data: profile } = useQuery({
    ...orpc.settings.getBudgetProfile.queryOptions(),
    meta: INLINE,
  });

  if (
    account === undefined ||
    passkeyCount === undefined ||
    banks === undefined ||
    profile === undefined
  ) {
    return null;
  }

  const isDone = {
    bank: banks.connections.length > 0,
    budget: profile.lines.length > 0,
    protection: account.hasTwoFactor || passkeyCount > 0,
  } satisfies Record<FirstStep, boolean>;

  const remaining = FIRST_STEPS.filter((step) => !isDone[step]);

  return {
    doneCount: FIRST_STEPS.length - remaining.length,
    remaining,
    total: FIRST_STEPS.length,
  };
};
