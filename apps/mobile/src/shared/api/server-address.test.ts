import { describe, expect, it } from "bun:test";

import { parseServerAddress, serverHost } from "./server-address";

const encrypted = (url: string) => ({
  encrypted: true,
  kind: "valid" as const,
  url,
});

describe("parseServerAddress", () => {
  it("assumes https when no scheme is typed", () => {
    expect(parseServerAddress(" freenary.example.com ")).toEqual(
      encrypted("https://freenary.example.com")
    );
  });

  it("keeps the origin of a pasted page address", () => {
    expect(
      parseServerAddress("https://Freenary.example.com:8443/settings?a=1#x")
    ).toEqual(encrypted("https://freenary.example.com:8443"));
  });

  it("marks http as not encrypted", () => {
    expect(parseServerAddress("http://192.168.1.20:3001")).toEqual({
      encrypted: false,
      kind: "valid",
      url: "http://192.168.1.20:3001",
    });
  });

  it.each([
    "",
    "   ",
    "my server",
    "ftp://freenary.example.com",
    "freenary://sign-in",
    "https://camille:secret@freenary.example.com",
    "https://",
  ])("refuses %p", (typed) => {
    expect(parseServerAddress(typed)).toEqual({ kind: "invalid" });
  });
});

describe("serverHost", () => {
  it("shows the address without its scheme", () => {
    expect(serverHost("http://192.168.1.20:3001")).toBe("192.168.1.20:3001");
  });
});
