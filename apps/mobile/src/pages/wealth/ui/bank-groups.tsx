import type { Overview } from "@freenary/app-model/dashboard-outputs";
import { View } from "react-native";

import { AccountRow, BankHeader, syncedLabel } from "@/entities/account";
import { useBankAccess, useConnections } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { momentLabelOf } from "@/shared/lib/moment-label";
import { Banner, RowGroup } from "@/shared/ui";

import { bankGroupsOf, pausedConnectionsOf } from "../model/bank-groups";
import type { BankGroup } from "../model/bank-groups";

const isPaused = ({ connection }: BankGroup): boolean =>
  connection !== null && connection.status !== "ACTIVE";

const statusOf = (group: BankGroup): string | undefined => {
  if (group.connection === null) {
    return undefined;
  }

  return isPaused(group)
    ? m.mobile_wealth_sign_in_again()
    : syncedLabel(group.connection.lastSyncedAt);
};

export const PausedBanks = () => {
  const { connections } = useConnections();
  const { openingId, reconnect } = useBankAccess();

  return pausedConnectionsOf(connections).map((connection) => (
    <Banner
      action={{
        label: m.bank_reconnect(),
        loading: openingId === connection.id,
        onPress: () => {
          void reconnect(connection);
        },
      }}
      key={connection.id}
      text={
        connection.lastSyncedAt
          ? m.mobile_wealth_reconnect_text({
              date: momentLabelOf(connection.lastSyncedAt).date,
            })
          : undefined
      }
      title={m.mobile_wealth_reconnect_title({
        institution: connection.institutionName,
      })}
      tone="warning"
    />
  ));
};

export const BankGroups = ({ overview }: { overview: Overview }) => {
  const { connections } = useConnections();
  const groups = bankGroupsOf(
    overview.accounts,
    connections,
    m.manual_accounts_title()
  );

  return groups.map((group) => (
    <View key={group.id}>
      <BankHeader
        name={group.name}
        needsAttention={isPaused(group)}
        status={statusOf(group)}
      />
      <RowGroup>
        {group.accounts.map((account) => (
          <AccountRow
            account={account}
            isStale={isPaused(group)}
            key={account.id}
            reportingCurrency={overview.currency}
          />
        ))}
      </RowGroup>
    </View>
  ));
};
