import { describe, expect, it } from "bun:test";

import { callbackDestination, mobileCallbackUrl } from "./callback-destination";

describe("callbackDestination", () => {
  it("reads the target the connection was started from", () => {
    expect(callbackDestination(JSON.stringify({ returnTo: "mobile" }))).toBe(
      "mobile"
    );
  });

  it("falls back to onboarding on a state it cannot read", () => {
    expect(callbackDestination("{")).toBe("onboarding");

    expect(
      callbackDestination(JSON.stringify({ returnTo: "https://evil.example" }))
    ).toBe("onboarding");
  });
});

describe("mobileCallbackUrl", () => {
  it("carries every answer of the bank to the app", () => {
    const url = new URL(
      mobileCallbackUrl("enable_banking", { code: "a&b=c", state: "{}" })
    );

    expect(url.protocol).toBe("freenary:");
    expect(url.pathname).toBe("/enable_banking");
    expect(url.searchParams.get("code")).toBe("a&b=c");
    expect(url.searchParams.get("state")).toBe("{}");
  });
});
