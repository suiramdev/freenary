import { Effect } from "effect";

import { askAuth, AuthRefused, queryClient } from "@/shared/api";
import { createStore } from "@/shared/lib/store";

import { linkedAccountsQueryOptions } from "../api/security-queries";
import { PASSWORD_PROVIDER } from "../lib/sign-in-providers";

type Settle = (isConfirmed: boolean) => void;

const NO_ANSWER_STATUS = 0;
const SESSION_NOT_FRESH = "SESSION_NOT_FRESH";

export const passwordPrompt = createStore<Settle | null>(null);

export const settlePasswordPrompt = (isConfirmed: boolean): void => {
  passwordPrompt.get()?.(isConfirmed);
  passwordPrompt.set(null);
};

const askForPassword = (): Promise<boolean> => {
  const { promise, resolve } = Promise.withResolvers<boolean>();

  settlePasswordPrompt(false);
  passwordPrompt.set(resolve);

  return promise;
};

const hasPassword = async (): Promise<boolean> => {
  const accounts = await queryClient.fetchQuery(linkedAccountsQueryOptions());

  return accounts.some(({ providerId }) => providerId === PASSWORD_PROVIDER);
};

const isStale = ({ code }: AuthRefused): boolean => code === SESSION_NOT_FRESH;

const ask = <T>(request: () => Promise<T>): Effect.Effect<T, AuthRefused> =>
  Effect.tryPromise({
    catch: (cause) =>
      cause instanceof AuthRefused
        ? cause
        : new AuthRefused({ status: NO_ANSWER_STATUS }),
    try: request,
  });

const confirmThen = Effect.fn("settings.confirmThen")(function* confirmThen<T>(
  request: () => Promise<T>,
  refusal: AuthRefused
) {
  if (!(yield* ask(hasPassword))) {
    return yield* refusal;
  }

  const isConfirmed = yield* Effect.promise(askForPassword);

  return isConfirmed ? yield* ask(request) : null;
});

export const withFreshSession = <T>(
  request: () => Promise<T>
): Promise<T | null> =>
  Effect.runPromise(
    ask(request).pipe(
      Effect.catchTag("AuthRefused", (refusal) =>
        isStale(refusal) ? confirmThen(request, refusal) : Effect.fail(refusal)
      )
    )
  );

export const confirmPassword = (password: string) =>
  askAuth((client) =>
    client.$fetch<object>("/reauthenticate", {
      body: { password },
      method: "POST",
    })
  );
