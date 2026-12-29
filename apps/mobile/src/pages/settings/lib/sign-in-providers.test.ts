import { expect, test } from "bun:test";

import { providerChoices } from "./sign-in-providers";

test("lists offered providers, then linked ones the server no longer offers", () => {
  const choices = providerChoices(
    [
      { id: "a", providerId: "credential" },
      { id: "b", providerId: "authentik" },
      { id: "c", providerId: "retired" },
    ],
    [
      { id: "authentik", name: "Authentik" },
      { id: "github", name: "GitHub" },
    ]
  );

  expect(choices).toEqual([
    { label: "Authentik", linkedAccountId: "b", providerId: "authentik" },
    { label: "GitHub", linkedAccountId: null, providerId: "github" },
    { label: "retired", linkedAccountId: "c", providerId: "retired" },
  ]);
});
