import { Data, Effect } from "effect";

import { noteNetworkFailure, noteResponse } from "./reachability";

export class ServerUnreachable extends Data.TaggedError("ServerUnreachable")<{
  readonly cause: unknown;
}> {}

export const serverFetch = (
  input: string,
  init: RequestInit
): Promise<Response> =>
  Effect.runPromise(
    Effect.tryPromise({
      catch: (cause) => new ServerUnreachable({ cause }),
      try: () => fetch(input, { ...init, credentials: "omit" }),
    }).pipe(
      Effect.tap((response) =>
        Effect.sync(() => noteResponse(response.status))
      ),
      Effect.tapError(() =>
        init.signal?.aborted ? Effect.void : Effect.sync(noteNetworkFailure)
      )
    )
  );
