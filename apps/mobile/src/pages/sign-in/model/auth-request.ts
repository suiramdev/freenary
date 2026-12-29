import { Effect } from "effect";

import { client } from "@/shared/api";

import { NO_ANSWER_STATUS } from "../lib/auth-error-message";
import type { AuthRequestError } from "../lib/auth-error-message";

interface AuthAttempt<T> {
  readonly data: T | null;
  readonly error: AuthRequestError | null;
}

export const attemptAuthRequest = <T>(
  run: () => Promise<AuthAttempt<T>>
): Promise<AuthAttempt<T>> =>
  Effect.runPromise(
    Effect.tryPromise(run).pipe(
      Effect.orElseSucceed((): AuthAttempt<T> => ({
        data: null,
        error: { status: NO_ANSWER_STATUS },
      }))
    )
  );

export const readViewerKind = (): Promise<"guest" | "member" | "unknown"> =>
  Effect.runPromise(
    Effect.tryPromise(() => client.auth.viewer()).pipe(
      Effect.map(({ kind }) => kind),
      Effect.orElseSucceed(() => "unknown" as const)
    )
  );
