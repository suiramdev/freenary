import {
  MINIMUM_SERVER_VERSION,
  serverCompatibility,
} from "@freenary/domain/mobile-app";
import type { ServerVersion } from "@freenary/domain/mobile-app";
import { Data, Effect } from "effect";

import { ServerUnreachable, visitServer } from "@/shared/api";

import type { ServerCheck, ServerProblem } from "../lib/server-checks";

class ServerRefused extends Data.TaggedError("ServerRefused")<{
  readonly problem: ServerProblem;
}> {}

const refuse = (problem: ServerProblem) => new ServerRefused({ problem });

const ask = <T>(request: () => Promise<T>) =>
  Effect.tryPromise({
    catch: (cause) =>
      refuse({
        check: "answers",
        kind:
          cause instanceof ServerUnreachable ? "unreachable" : "not-freenary",
      }),
    try: request,
  });

const versionProblem = (
  appVersion: string,
  server: ServerVersion
): ServerProblem | null => {
  const kind = serverCompatibility(appVersion, server);

  if (kind === "compatible") {
    return null;
  }

  return kind === "server-too-old"
    ? {
        check: "version",
        kind,
        minimum: MINIMUM_SERVER_VERSION,
        version: server.version ?? "",
      }
    : {
        check: "version",
        kind,
        minimum: server.minimumAppVersion,
        version: appVersion,
      };
};

const checks = Effect.fn("connect.checkServer")(function* checkServer(
  url: string,
  appVersion: string,
  onCheck: (check: ServerCheck) => void
) {
  const visited = visitServer(url);
  const version = yield* ask(() => visited.instance.version());
  const mismatch = versionProblem(appVersion, version);

  onCheck("version");

  if (mismatch !== null) {
    return yield* refuse(mismatch);
  }

  const setup = yield* ask(() => visited.instance.status());

  onCheck("sign-in");

  return setup.completed
    ? null
    : yield* refuse({ check: "sign-in", kind: "setup-unfinished" });
});

export const checkServer = (
  url: string,
  appVersion: string,
  onCheck: (check: ServerCheck) => void
): Promise<ServerProblem | null> =>
  Effect.runPromise(
    checks(url, appVersion, onCheck).pipe(
      Effect.catchTag("ServerRefused", ({ problem }) => Effect.succeed(problem))
    )
  );
