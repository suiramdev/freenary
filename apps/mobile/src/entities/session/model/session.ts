import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { useEffect, useSyncExternalStore } from "react";

import {
  authClient,
  eraseLocalData,
  forgetSessionCookie,
  orpc,
  queryClient,
  server,
  sessionCookie,
  sessionRefusal,
} from "@/shared/api";
import { createStore } from "@/shared/lib/store";

import { sessionPhaseOf } from "./session-phase";
import type { CookieState, SessionPhase } from "./session-phase";

const cookieState = createStore<CookieState>("unknown");

const viewerOptions = () => ({
  ...orpc.auth.viewer.queryOptions(),
  meta: { errorShownInline: true },
});

export const readSession = async (): Promise<void> => {
  const cookie = server.url() === null ? "" : await sessionCookie();

  cookieState.set(cookie.includes("session_token") ? "present" : "absent");
};

export const refreshViewer = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: orpc.auth.viewer.key() });

export const beginSession = async (): Promise<void> => {
  queryClient.clear();
  await readSession();
};

export const endLocalSession = async (): Promise<void> => {
  await forgetSessionCookie();
  cookieState.set("absent");
  await eraseLocalData();
};

export const signOut = async (): Promise<{ revoked: boolean }> => {
  const revoked = await Effect.runPromise(
    Effect.tryPromise(() => authClient().signOut()).pipe(
      Effect.map(({ error }) => error === null),
      Effect.tapError((failure) =>
        Effect.logWarning("The server did not confirm the sign-out", failure)
      ),
      Effect.orElseSucceed(() => false)
    )
  );

  await endLocalSession();

  return { revoked };
};

export const changeServer = async (): Promise<void> => {
  await (cookieState.get() === "present" ? signOut() : endLocalSession());

  server.forget();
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
