import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { AccountRow } from "@/entities/account";
import { LeftOutAccounts, useConnections } from "@/features/bank-connection";
import type { BankAnswer } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { useColors, withAlpha } from "@/shared/theme";
import { Button, Icon, RowGroup, Skeleton, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  content: { gap: 20 },
  heading: { alignItems: "center", gap: 6, paddingHorizontal: 16 },
  mark: {
    alignItems: "center",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    marginBottom: 8,
    width: 56,
  },
  text: { textAlign: "center" },
});

const WASH = 0.14;
const SKELETON_HEIGHT = 120;

export const ConnectedBank = ({
  answer,
  onDone,
}: {
  answer: Extract<BankAnswer, { kind: "connected" }>;
  onDone: () => void;
}) => {
  const colors = useColors();
  const { connections } = useConnections();
  const overview = useQuery(orpc.portfolio.getOverview.queryOptions());
  const [hasChosen, setHasChosen] = useState(false);

  const held =
    connections.find(({ id }) => id === answer.connectionId)?.accounts ?? [];

  const leftOut = held.filter(
    (account) =>
      !account.inConsent && answer.leftOutAccountIds.includes(account.id)
  );

  const shared = new Set(
    held.flatMap((account) => (account.inConsent ? [account.id] : []))
  );

  const accounts =
    overview.data?.accounts.filter(({ id }) => shared.has(id)) ?? [];

  if (leftOut.length > 0 && !hasChosen) {
    return (
      <LeftOutAccounts accounts={leftOut} onDone={() => setHasChosen(true)} />
    );
  }

  return (
    <View style={styles.content}>
      <View style={styles.heading}>
        <View
          style={[
            styles.mark,
            { backgroundColor: withAlpha(colors.success, WASH) },
          ]}
        >
          <Icon color={colors.success} name="check" size={28} />
        </View>
        <Text
          accessibilityRole="header"
          size="section"
          style={styles.text}
          weight="semibold"
        >
          {shared.size > 0
            ? m.bank_callback_success_accounts({ count: shared.size })
            : m.bank_callback_success()}
        </Text>
        <Text style={styles.text} tone="muted">
          {m.mobile_bank_connected_text()}
        </Text>
      </View>
      {overview.data ? (
        <RowGroup>
          {accounts.map((account) => (
            <AccountRow
              account={account}
              key={account.id}
              opens="settings-sheet"
              reportingCurrency={overview.data.currency}
            />
          ))}
        </RowGroup>
      ) : (
        <Skeleton height={SKELETON_HEIGHT} radius={22} />
      )}
      <Button label={m.mobile_bank_done()} onPress={onDone} />
    </View>
  );
};
