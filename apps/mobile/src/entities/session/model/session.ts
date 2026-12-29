import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { reloadAppAsync } from "expo";
import { useEffect, useSyncExternalStore } from "react";

import {
  authClient,
  eraseLocalData,
  forgetSessionCookie,
  hasSession,
  orpc,
  queryClient,
  server,
  sessionRefusal,
} from "@/shared/api";
import { createStore } from "@/shared/lib/store";

import { warnSessionStaysOpen } from "../lib/session-alerts";
import { sessionPhaseOf } from "./session-phase";
import type { CookieState, SessionPhase } from "./session-phase";

const REVOKE_TIMEOUT = "5 seconds";

const cookieState = createStore<CookieState>("unknown");

const viewerOptions = () => ({
  ...orpc.auth.viewer.queryOptions(),
  meta: { errorShownInline: true },
});

const readSession = async (): Promise<void> => {
  cookieState.set((await hasSession()) ? "present" : "absent");
};

export const refreshViewer = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: orpc.auth.viewer.key() });

export const beginSession = async (): Promise<void> => {
  queryClient.clear();
  sessionRefusal.set(0);
  await readSession();
};

const forgetMemory = (): Promise<void> =>
  Effect.runPromise(
    Effect.tryPromise(() => reloadAppAsync("The session ended")).pipe(
      Effect.tapError((cause) =>
        Effect.logWarning("The app did not reload", cause)
      ),
      Effect.orElseSucceed(() => cookieState.set("absent"))
    )
  );

const eraseSession = async (): Promise<void> => {
  cookieState.set("unknown");
  await forgetSessionCookie();
  await eraseLocalData();
};

const revokeSession = (): Promise<boolean> =>
  Effect.runPromise(
    Effect.tryPromise(() => authClient().signOut()).pipe(
      Effect.timeout(REVOKE_TIMEOUT),
      Effect.map(({ error }) => error === null),
      Effect.tapError((failure) =>
        Effect.logWarning("The server did not confirm the sign-out", failure)
      ),
      Effect.orElseSucceed(() => false)
    )
  );

const endLocalSession = async (): Promise<void> => {
  await eraseSession();
  await forgetMemory();
};

const revokeAndErase = async (isWarned: boolean): Promise<void> => {
  const isRevoked = await revokeSession();

  await eraseSession();

  if (!isRevoked && !isWarned) {
    await warnSessionStaysOpen();
  }
};

export const signOut = async ({
  isWarned = false,
}: { isWarned?: boolean } = {}): Promise<void> => {
  await revokeAndErase(isWarned);
  await forgetMemory();
};

export const changeServer = async ({
  isWarned = false,
}: { isWarned?: boolean } = {}): Promise<void> => {
  if (cookieState.get() !== "present") {
    await eraseLocalData();
    server.forget();

    return;
  }

  await revokeAndErase(isWarned);
  server.forget();
  await forgetMemory();
};

export const connectServer = async (url: string): Promise<void> => {
  await eraseSession();
  server.save(url);
};

export const useSessionPhase = (): SessionPhase => {
  const serverUrl = useSyncExternalStore(server.subscribe, server.url);
  const cookie = useSyncExternalStore(cookieState.subscribe, cookieState.get);
  const refusals = useSyncExternalStore(
    sessionRefusal.subscribe,
    sessionRefusal.get
  );

  const viewer = useQuery({
    ...viewerOptions(),
    enabled: cookie === "present",
  });

  const isGuest = viewer.data?.kind === "guest";

  useEffect(() => {
    if (serverUrl !== null) {
      void readSession();
    }
  }, [serverUrl]);

  useEffect(() => {
    if (cookie === "present" && (isGuest || refusals > 0)) {
      sessionRefusal.set(0);
      void endLocalSession();
    }
  }, [cookie, isGuest, refusals]);

  return sessionPhaseOf({
    cookie,
    hasServer: serverUrl !== null,
    isViewerFailed: viewer.isError,
    viewer: viewer.data,
  });
};
