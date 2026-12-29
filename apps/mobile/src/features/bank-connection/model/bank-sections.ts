import { foldForSearch } from "@freenary/app-model/search-text";

import type { BankConnection, BankInstitution } from "./use-connections";

export type BankOption =
  | { readonly connection: BankConnection; readonly kind: "connected" }
  | { readonly bank: BankInstitution; readonly kind: "available" };

export interface BankSection {
  readonly country: string | null;
  readonly data: readonly BankOption[];
}

const matcherOf = (search: string) => {
  const needle = foldForSearch(search.trim());

  return (...texts: readonly (string | null)[]): boolean =>
    needle === "" ||
    texts.some((text) => text !== null && foldForSearch(text).includes(needle));
};

const bankKey = (country: string | null, id: string | null): string =>
  `${country ?? ""}:${id ?? ""}`;

export const bankSectionsOf = ({
  banks,
  connections,
  countryName,
  search,
  taxCountries,
}: {
  banks: readonly BankInstitution[];
  connections: readonly BankConnection[];
  countryName: (code: string) => string;
  search: string;
  taxCountries: readonly string[];
}): BankSection[] => {
  const matches = matcherOf(search);
  const connectedKeys = new Set(
    connections.map((connection) =>
      bankKey(connection.institutionCountry, connection.institutionId)
    )
  );

  const connected = connections.flatMap((connection) =>
    matches(connection.institutionName)
      ? [{ connection, kind: "connected" as const }]
      : []
  );

  const byCountry = Map.groupBy(
    banks.filter(
      (bank) =>
        !connectedKeys.has(bankKey(bank.country, bank.id)) &&
        matches(bank.name, bank.bic)
    ),
    (bank) => bank.country
  );

  const residencyFirst = [...byCountry.keys()].toSorted(
    (left, right) =>
      Number(taxCountries.includes(right)) -
        Number(taxCountries.includes(left)) ||
      countryName(left).localeCompare(countryName(right))
  );

  const sections = residencyFirst.map((country) => ({
    country,
    data: (byCountry.get(country) ?? []).map((bank) => ({
      bank,
      kind: "available" as const,
    })),
  }));

  return connected.length === 0
    ? sections
    : [{ country: null, data: connected }, ...sections];
};
