import { Data, Effect } from "effect";

import { noteNetworkFailure, noteResponse } from "./reachability";

export class ServerUnreachable extends Data.TaggedError("ServerUnreachable")<{
  readonly cause: unknown;
}> {}

export const NOT_STORED = { "cache-control": "no-store" } as const;

const notStored = (init: RequestInit): Headers => {
  const headers = new Headers(init.headers);

  for (const [name, value] of Object.entries(NOT_STORED)) {
    headers.set(name, value);
  }

  return headers;
};

export const serverFetch = (
  input: string,
  init: RequestInit
): Promise<Response> =>
  Effect.runPromise(
    Effect.tryPromise({
      catch: (cause) => new ServerUnreachable({ cause }),
      try: () =>
        fetch(input, {
          ...init,
          credentials: "omit",
          headers: notStored(init),
        }),
    }).pipe(
      Effect.tap((response) =>
        Effect.sync(() => noteResponse(response.status))
      ),
      Effect.tapError(() =>
        init.signal?.aborted ? Effect.void : Effect.sync(noteNetworkFailure)
      )
    )
  );
