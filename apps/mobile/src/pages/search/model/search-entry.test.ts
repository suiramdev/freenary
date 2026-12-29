import { expect, test } from "bun:test";

import { matchingEntries } from "./search-entry";

const ENTRIES = [
  { detail: "Banque Lumière", label: "Compte de chèques" },
  { label: "Settings" },
];

const labelsOf = (search: string) =>
  matchingEntries(ENTRIES, search).map(({ label }) => label);

test("matches the label or the detail, whatever the case and accents", () => {
  expect(labelsOf("CHEQUES")).toEqual(["Compte de chèques"]);
  expect(labelsOf("lumiere")).toEqual(["Compte de chèques"]);
  expect(labelsOf("sett")).toEqual(["Settings"]);
  expect(labelsOf("nothing")).toEqual([]);
});
