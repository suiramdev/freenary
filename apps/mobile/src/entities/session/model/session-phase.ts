export type CookieState = "absent" | "present" | "unknown";

export type SessionPhase =
  | "connect"
  | "loading"
  | "onboarding"
  | "ready"
  | "signed-out"
  | "unreachable";

export interface SessionInput {
  readonly cookie: CookieState;
  readonly hasServer: boolean;
  readonly isViewerFailed: boolean;
  readonly viewer:
    | { readonly kind: "guest" }
    | { readonly kind: "member"; readonly onboarded: boolean }
    | undefined;
}

export const sessionPhaseOf = ({
  cookie,
  hasServer,
  isViewerFailed,
  viewer,
}: SessionInput): SessionPhase => {
  if (!hasServer) {
    return "connect";
  }

  if (cookie !== "present") {
    return cookie === "absent" ? "signed-out" : "loading";
  }

  if (viewer === undefined) {
    return isViewerFailed ? "unreachable" : "loading";
  }

  if (viewer.kind === "guest") {
    return "signed-out";
  }

  return viewer.onboarded ? "ready" : "onboarding";
};
