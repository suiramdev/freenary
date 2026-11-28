import { describe, expect, it } from "bun:test";

import { JSDOM } from "jsdom";

import { createSafeStorage } from "@/shared/lib/safe-storage";

describe("blocked Web Storage handling", () => {
  it("returns null and ignores writes/removals when localStorage throws SecurityError", () => {
    const opaqueOrigin = new JSDOM("<!doctype html><html><body></body></html>");
    const storage = createSafeStorage(() => opaqueOrigin.window.localStorage);

    expect(storage.getItem("freenary.assistant.model")).toBeNull();
    expect(() =>
      storage.setItem("freenary.assistant.model", "gpt-5")
    ).not.toThrow();

    expect(() => storage.removeItem("freenary.assistant.model")).not.toThrow();
  });

  it("returns null and ignores writes/removals when sessionStorage throws SecurityError", () => {
    const opaqueOrigin = new JSDOM("<!doctype html><html><body></body></html>");
    const storage = createSafeStorage(() => opaqueOrigin.window.sessionStorage);

    expect(storage.getItem("freenary:onboarding")).toBeNull();
    expect(() => storage.setItem("freenary:onboarding", "{}")).not.toThrow();

    expect(() => storage.removeItem("freenary:onboarding")).not.toThrow();
  });
});
