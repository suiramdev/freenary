import { describe, expect, it } from "bun:test";

import { checkStateOf, SERVER_CHECKS } from "./server-checks";

describe("checkStateOf", () => {
  it("shows what is done, running and still to come", () => {
    expect(
      SERVER_CHECKS.map((check) => checkStateOf(check, "version", null))
    ).toEqual(["done", "running", "waiting"]);
  });

  it("stops at the check that failed", () => {
    expect(
      SERVER_CHECKS.map((check) =>
        checkStateOf(check, "version", {
          check: "version",
          kind: "server-too-old",
          minimum: "0.5.0",
          version: "0.4.0",
        })
      )
    ).toEqual(["done", "failed", "waiting"]);
  });
});
