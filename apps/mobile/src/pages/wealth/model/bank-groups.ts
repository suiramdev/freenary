import type { PortfolioAccount } from "@/entities/account";
import type { BankConnection } from "@/features/bank-connection";

export interface BankGroup {
  readonly accounts: readonly PortfolioAccount[];
  readonly connection: BankConnection | null;
  readonly id: string;
  readonly name: string;
}

export const bankGroupsOf = (
  accounts: readonly PortfolioAccount[],
  connections: readonly BankConnection[],
  manualName: string
): BankGroup[] => {
  const connectionOf = new Map(
    connections.flatMap((connection) =>
      connection.accounts.map(({ id }) => [id, connection] as const)
    )
  );

  const groups = new Map<
    string,
    BankGroup & { accounts: PortfolioAccount[] }
  >();

  for (const account of accounts) {
    const connection = connectionOf.get(account.id) ?? null;
    const name = account.isManual ? manualName : account.institutionName;
    const id = connection?.id ?? name;
    const group = groups.get(id);

    if (group) {
      group.accounts.push(account);
    } else {
      groups.set(id, { accounts: [account], connection, id, name });
    }
  }

  return [...groups.values()].toSorted(
    (left, right) =>
      Number(left.accounts[0]?.isManual) - Number(right.accounts[0]?.isManual)
  );
};

export const pausedConnectionsOf = (
  connections: readonly BankConnection[]
): BankConnection[] =>
  connections.filter((connection) => connection.status !== "ACTIVE");
