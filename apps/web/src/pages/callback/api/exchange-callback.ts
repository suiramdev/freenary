import { redirect } from "@tanstack/react-router";
import { Data, Effect } from "effect";

import { client } from "@/shared/api";
import { authClient } from "@/shared/auth";

import {
  callbackDestination,
  mobileCallbackUrl,
} from "../lib/callback-destination";
import type { CallbackDestination } from "../lib/callback-destination";

class BankCodeExchangeFailed extends Data.TaggedError(
  "BankCodeExchangeFailed"
)<{
  readonly providerId: string;
  readonly cause: unknown;
}> {}

const exchangeCallbackCode = (
  providerId: string,
  params: Record<string, string>,
  state: string
) =>
  Effect.tryPromise({
    catch: (cause) => new BankCodeExchangeFailed({ cause, providerId }),
    try: () => client.bankConnection.exchangeCode({ params, providerId }),
  }).pipe(
    Effect.map((exchanged) => ({
      accounts: exchanged.accounts,
      leftOutAccountIds: exchanged.leftOutAccountIds,
      ok: true as const,
      returnTo: exchanged.returnTo,
    })),
    Effect.catchTag("BankCodeExchangeFailed", () =>
      Effect.succeed({
        ok: false as const,
        reason: "failed" as const,
        returnTo: callbackDestination(state),
      })
    )
  );

export type ExchangeResult =
  | {
      readonly accounts: readonly unknown[];
      readonly leftOutAccountIds: string[];
      readonly ok: true;
      readonly returnTo: CallbackDestination;
    }
  | {
      readonly ok: false;
      readonly reason: "declined" | "failed" | "incomplete";
      readonly returnTo: CallbackDestination;
    };

export type CallbackOutcome =
  | { readonly appUrl: string; readonly exchangeResult?: undefined }
  | { readonly appUrl?: undefined; readonly exchangeResult: ExchangeResult };

export const exchangeCallback = async ({
  params,
  search,
}: {
  params: { provider: string };
  search: Record<string, string>;
}): Promise<CallbackOutcome> => {
  if (search.state && callbackDestination(search.state) === "mobile") {
    return { appUrl: mobileCallbackUrl(params.provider, search) };
  }

  const session = await authClient.getSession();

  if (!session.data) {
    throw redirect({ to: "/login" });
  }

  const { error, state } = search;

  if (error) {
    return {
      exchangeResult: {
        ok: false as const,
        reason: "declined" as const,
        returnTo: state ? callbackDestination(state) : "onboarding",
      },
    };
  }

  if (!state) {
    return {
      exchangeResult: {
        ok: false as const,
        reason: "incomplete" as const,
        returnTo: "onboarding" as const,
      },
    };
  }

  return {
    exchangeResult: await Effect.runPromise(
      exchangeCallbackCode(params.provider, search, state)
    ),
  };
};
