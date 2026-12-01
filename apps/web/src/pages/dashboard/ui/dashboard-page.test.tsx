import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { ORPCError } from "@orpc/client";
import { JSDOM } from "jsdom";

import type * as DashboardPageModule from "./dashboard-page";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
});

const BROWSER_GLOBALS = {
  Element: dom.window.Element,
  HTMLElement: dom.window.HTMLElement,
  MutationObserver: dom.window.MutationObserver,
  Node: dom.window.Node,
  document: dom.window.document,
  getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
  navigator: dom.window.navigator,
  window: dom.window,
};

let dashboardPageModule: typeof DashboardPageModule;

beforeAll(async () => {
  for (const [name, value] of Object.entries(BROWSER_GLOBALS)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }

  dom.window.__FREENARY_SERVER_URL__ = "http://localhost";

  dashboardPageModule = await import("./dashboard-page");
});

afterAll(() => {
  for (const name of Object.keys(BROWSER_GLOBALS)) {
    Reflect.deleteProperty(globalThis, name);
  }
});

describe("isDashboardNotFoundError", () => {
  it("returns true for a NOT_FOUND ORPCError", () => {
    const { isDashboardNotFoundError } = dashboardPageModule;
    const error = new ORPCError("NOT_FOUND", {
      message: "Dashboard not found",
    });

    expect(isDashboardNotFoundError(error)).toBe(true);
  });

  it("returns false for a non-NOT_FOUND ORPCError", () => {
    const { isDashboardNotFoundError } = dashboardPageModule;
    const error = new ORPCError("INTERNAL_SERVER_ERROR", {
      message: "Internal server error",
    });

    expect(isDashboardNotFoundError(error)).toBe(false);
  });

  it("returns false for a plain error", () => {
    const { isDashboardNotFoundError } = dashboardPageModule;

    expect(isDashboardNotFoundError(new Error("boom"))).toBe(false);
  });

  it("returns false for null and undefined", () => {
    const { isDashboardNotFoundError } = dashboardPageModule;

    expect(isDashboardNotFoundError(null)).toBe(false);
    expect(isDashboardNotFoundError(undefined)).toBe(false);
  });
});
