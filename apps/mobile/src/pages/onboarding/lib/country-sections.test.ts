import { describe, expect, it } from "bun:test";

import { countriesFor } from "@freenary/app-model/countries";

import { countrySectionsOf } from "./country-sections";

const keysOf = (selected: string[], query = "") =>
  countrySectionsOf(countriesFor("en"), selected, query).map((section) => [
    section.key,
    section.data.map(({ code }) => code).slice(0, 2),
  ]);

describe("countrySectionsOf", () => {
  it("lists the fully supported country first", () => {
    expect(keysOf([])).toEqual([["all", ["FR", "AF"]]]);
  });

  it("keeps the chosen countries in view while searching", () => {
    expect(keysOf(["FR"], "belg")).toEqual([
      ["selected", ["FR"]],
      ["all", ["BE"]],
    ]);
  });
});
