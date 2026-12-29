import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Button, Icon, RowGroup, Text } from "@/shared/ui";

import { connectedAccountLabel } from "../model/connection-text";
import type { ConnectedAccount } from "../model/use-connections";
import { useDeleteAccounts } from "../model/use-delete-accounts";

const styles = StyleSheet.create({
  actions: { gap: 8 },
  box: {
    alignItems: "center",
    borderRadius: 7,
    borderWidth: 1.5,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  content: { gap: 16 },
  heading: { gap: 4, paddingHorizontal: 4 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: { flex: 1, gap: 1 },
});

const SEPARATOR_INSET = 52;

const AccountChoice = ({
  account,
  isTicked,
  onToggle,
}: {
  account: ConnectedAccount;
  isTicked: boolean;
  onToggle: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isTicked }}
      onPress={onToggle}
      style={styles.row}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: isTicked ? colors.nativeTint : undefined,
            borderColor: isTicked ? colors.nativeTint : colors.mutedForeground,
          },
        ]}
      >
        {isTicked ? (
          <Icon color={colors.nativeGroup} name="check" size={16} />
        ) : null}
      </View>
      <View style={styles.text}>
        <Text weight="medium">{connectedAccountLabel(account)}</Text>
        <Text size="footnote" tone="muted">
          {m.bank_account_transaction_count({
            count: account.transactionCount,
          })}
        </Text>
      </View>
    </Pressable>
  );
};

export const LeftOutAccounts = ({
  accounts,
  onDone,
}: {
  accounts: readonly ConnectedAccount[];
  onDone: () => void;
}) => {
  const [ticked, setTicked] = useState<readonly string[]>([]);
  const deleteAccounts = useDeleteAccounts({ onDeleted: onDone });

  const toggle = (id: string) =>
    setTicked((current) =>
      current.includes(id)
        ? current.filter((known) => known !== id)
        : [...current, id]
    );

  return (
    <View style={styles.content}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" size="section" weight="semibold">
          {m.bank_left_out_title({ count: accounts.length })}
        </Text>
        <Text size="callout" tone="muted">
          {m.bank_left_out_description({ count: accounts.length })}
        </Text>
      </View>
      <RowGroup separatorInset={SEPARATOR_INSET}>
        {accounts.map((account) => (
          <AccountChoice
            account={account}
            isTicked={ticked.includes(account.id)}
            key={account.id}
            onToggle={() => toggle(account.id)}
          />
        ))}
      </RowGroup>
      <View style={styles.actions}>
        <Button
          disabled={deleteAccounts.isPending}
          label={m.bank_left_out_keep()}
          onPress={onDone}
        />
        <Button
          disabled={ticked.length === 0}
          label={
            ticked.length === 0
              ? m.bank_left_out_delete_none()
              : m.bank_left_out_delete({ count: ticked.length })
          }
          loading={deleteAccounts.isPending}
          onPress={() => deleteAccounts.mutate(ticked)}
          variant="secondary"
        />
      </View>
    </View>
  );
};
