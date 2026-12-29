import { describe, expect, it } from "bun:test";

import type { PortfolioAccount } from "@/entities/account";
import type { BankConnection } from "@/features/bank-connection";

import { bankGroupsOf } from "./bank-groups";

const account = (
  id: string,
  institutionName: string,
  isManual = false
): PortfolioAccount => ({
  balanceMinor: 100,
  balances: [],
  bankName: id,
  currency: "EUR",
  customName: null,
  excluded: false,
  exclusionReason: null,
  id,
  institutionName,
  isManual,
  name: id,
  type: "CHECKING",
});

const connection = (id: string, accountIds: string[]): BankConnection => ({
  accounts: accountIds.map((accountId) => ({
    iban: null,
    id: accountId,
    inConsent: true,
    name: accountId,
    providerShared: true,
    transactionCount: 0,
    type: "CHECKING",
  })),
  id,
  institutionCountry: "FR",
  institutionId: "mock",
  institutionName: "Mock Bank",
  lastSyncedAt: null,
  status: "ACTIVE",
});

const idsOf = (groups: ReturnType<typeof bankGroupsOf>) =>
  groups.map(({ accounts, name }) => [name, accounts.map(({ id }) => id)]);

describe("bankGroupsOf", () => {
  it("keeps two connections to one bank apart, and hand-made accounts last", () => {
    const groups = bankGroupsOf(
      [
        account("flat", "Freenary", true),
        account("a", "Mock Bank"),
        account("b", "Mock Bank"),
        account("c", "Mock Bank"),
      ],
      [connection("first", ["a", "c"]), connection("second", ["b"])],
      "Entered by hand"
    );

    expect(idsOf(groups)).toEqual([
      ["Mock Bank", ["a", "c"]],
      ["Mock Bank", ["b"]],
      ["Entered by hand", ["flat"]],
    ]);
  });

  it("groups by bank name until the connections are loaded", () => {
    const groups = bankGroupsOf(
      [account("a", "Mock Bank"), account("b", "Other")],
      [],
      "Entered by hand"
    );

    expect(idsOf(groups)).toEqual([
      ["Mock Bank", ["a"]],
      ["Other", ["b"]],
    ]);
  });
});
