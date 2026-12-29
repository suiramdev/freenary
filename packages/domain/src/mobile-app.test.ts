import { describe, expect, it } from "bun:test";

import {
  MINIMUM_APP_VERSION,
  MINIMUM_SERVER_VERSION,
  serverCompatibility,
} from "./mobile-app";

const server = (version: string | null, minimumAppVersion = "0.1.0") => ({
  minimumAppVersion,
  version,
});

describe("serverCompatibility", () => {
  it("accepts the versions both sides ask for", () => {
    expect(
      serverCompatibility(MINIMUM_APP_VERSION, server(MINIMUM_SERVER_VERSION))
    ).toBe("compatible");
  });

  it("refuses a server released before the app's API", () => {
    expect(serverCompatibility("0.1.0", server("0.4.0"))).toBe(
      "server-too-old"
    );
  });

  it("refuses an app older than the server supports", () => {
    expect(serverCompatibility("0.1.0", server("1.2.0", "0.2.0"))).toBe(
      "app-too-old"
    );
  });

  it("accepts a server built from source, which carries no version", () => {
    expect(serverCompatibility("0.1.0", server(null))).toBe("compatible");
  });

  it("accepts a version it cannot read", () => {
    expect(serverCompatibility("0.1.0", server("nightly"))).toBe("compatible");
  });
});
