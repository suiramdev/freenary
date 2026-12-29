import { expect, test } from "bun:test";

import { setupKeyOf, spacedKey } from "./setup-key";

test("reads the key an authenticator app needs from the address", () => {
  expect(
    setupKeyOf(
      "otpauth://totp/Freenary:a%40b.c?secret=JBSWY3DPEHPK3PXP&issuer=Freenary"
    )
  ).toBe("JBSWY3DPEHPK3PXP");
});

test("groups the key by four, with a short last group", () => {
  expect(spacedKey("JBSWY3DPEH")).toBe("JBSW Y3DP EH");
  expect(spacedKey("")).toBe("");
});
