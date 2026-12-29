import { Data, Effect } from "effect";

import { authClient } from "./auth-client";
import type { AuthClient } from "./auth-client";
import { noteSessionRefusal } from "./query-client";

export interface AuthRefusal {
  readonly code?: string;
  readonly status: number;
}

export class AuthRefused extends Data.TaggedError("AuthRefused")<AuthRefusal> {}

const SESSION_ENDED = "UNAUTHORIZED";
const NO_ANSWER_STATUS = 0;

type Accepted<Answer> = Extract<Answer, { readonly error: null }>;

type AuthAnswer =
  | { readonly data: null; readonly error: AuthRefusal }
  | { readonly data: unknown; readonly error: null };

const isAccepted = <Given extends AuthAnswer>(
  answer: Given
): answer is Accepted<Given> & Given => answer.error === null;

export const askAuth = async <Given extends AuthAnswer>(
  request: (client: AuthClient) => Promise<Given>
): Promise<Accepted<Given>["data"]> => {
  const answer = await Effect.runPromise(
    Effect.tryPromise(() => request(authClient())).pipe(
      Effect.tapError((failure) =>
        Effect.logDebug("The server did not answer", failure)
      ),
      Effect.orElseSucceed(() => null)
    )
  );

  if (answer !== null && isAccepted(answer)) {
    return answer.data;
  }

  const refusal = answer?.error ?? { status: NO_ANSWER_STATUS };

  if (refusal.code === SESSION_ENDED) {
    noteSessionRefusal();
  }

  throw new AuthRefused({ code: refusal.code, status: refusal.status });
};
