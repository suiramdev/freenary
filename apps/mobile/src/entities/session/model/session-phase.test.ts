import { describe, expect, it } from "bun:test";

import { sessionPhaseOf } from "./session-phase";
import type { SessionInput } from "./session-phase";

const member = { kind: "member", onboarded: true } as const;

const phase = (input: Partial<SessionInput>) =>
  sessionPhaseOf({
    cookie: "present",
    hasServer: true,
    isViewerFailed: false,
    viewer: member,
    ...input,
  });

describe("sessionPhaseOf", () => {
  it("asks for a server first", () => {
    expect(phase({ hasServer: false })).toBe("connect");
  });

  it("waits for the stored session before showing the sign-in screen", () => {
    expect(phase({ cookie: "unknown", viewer: undefined })).toBe("loading");
    expect(phase({ cookie: "absent", viewer: undefined })).toBe("signed-out");
  });

  it("opens the app from the offline copy while the server is down", () => {
    expect(phase({ isViewerFailed: true })).toBe("ready");
  });

  it("says the server is unreachable when nothing was kept", () => {
    expect(phase({ isViewerFailed: true, viewer: undefined })).toBe(
      "unreachable"
    );
  });

  it("signs out when the server no longer knows the session", () => {
    expect(phase({ viewer: { kind: "guest" } })).toBe("signed-out");
  });

  it("sends a new account through the first run", () => {
    expect(phase({ viewer: { kind: "member", onboarded: false } })).toBe(
      "onboarding"
    );
  });
});
