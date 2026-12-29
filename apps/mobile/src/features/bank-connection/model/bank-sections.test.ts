import { describe, expect, it } from "bun:test";

import { bankSectionsOf } from "./bank-sections";
import type { BankConnection, BankInstitution } from "./use-connections";

const bank = (id: string, country: string): BankInstitution => ({
  bic: null,
  country,
  id,
  logo: null,
  name: id,
});

const connection: BankConnection = {
  accounts: [],
  id: "connection",
  institutionCountry: "FR",
  institutionId: "Crédit",
  institutionName: "Crédit",
  lastSyncedAt: null,
  status: "ACTIVE",
};

const banks = [
  bank("Belfius", "BE"),
  bank("Crédit", "FR"),
  bank("Rivage", "FR"),
];

const sections = (search: string, taxCountries: string[] = ["FR"]) =>
  bankSectionsOf({
    banks,
    connections: [connection],
    countryName: (code) => code,
    search,
    taxCountries,
  }).map((section) => [
    section.country,
    section.data.map((option) =>
      option.kind === "connected"
        ? option.connection.institutionName
        : option.bank.name
    ),
  ]);

describe("bankSectionsOf", () => {
  it("lists connected banks once, then the tax residency's", () => {
    expect(sections("")).toEqual([
      [null, ["Crédit"]],
      ["FR", ["Rivage"]],
      ["BE", ["Belfius"]],
    ]);
  });

  it("finds a bank without its accents", () => {
    expect(sections("credit")).toEqual([[null, ["Crédit"]]]);
  });
});
