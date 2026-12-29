import { describe, expect, it } from "bun:test";

import { bankCallbackHref, callbackParamsOf } from "./bank-link";

describe("bankCallbackHref", () => {
  it("keeps every answer of the bank for the callback screen", () => {
    const answer = new URLSearchParams({ code: "a&b=c", state: '{"n":1}' });

    const { params }: { params: Record<string, string> } = bankCallbackHref(
      `freenary://bank-callback/enable_banking?${answer}`
    );

    expect(params).toEqual({
      code: "a&b=c",
      provider: "enable_banking",
      state: '{"n":1}',
    });
  });
});

describe("callbackParamsOf", () => {
  it("separates the provider from what the bank answered", () => {
    expect(
      callbackParamsOf({ code: "abc", empty: undefined, provider: "mock" })
    ).toEqual({ params: { code: "abc" }, providerId: "mock" });
  });
});
