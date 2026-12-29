import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { accountName } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, RowGroup, Spinner, Text, ValueRow } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

import { useCsvImport } from "../model/use-csv-import";
import { useManualAccountDeletion } from "../model/use-manual-account-deletion";

const ICON_SIZE = 21;
const ICON_INSET = 49;

const styles = StyleSheet.create({
  action: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  footer: { paddingHorizontal: 16, paddingTop: 10 },
  groups: { gap: 22, paddingBottom: 24 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
});

const ActionRow = ({
  icon,
  isBusy = false,
  label,
  onPress,
}: {
  icon: IconName;
  isBusy?: boolean;
  label: string;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: isBusy, disabled: isBusy }}
      disabled={isBusy}
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
    >
      <Icon color={colors.mutedForeground} name={icon} size={ICON_SIZE} />
      <Text style={styles.label} tone="tint">
        {label}
      </Text>
      {isBusy ? <Spinner color={colors.mutedForeground} /> : null}
    </Pressable>
  );
};

export const ManualActions = ({ account }: { account: PortfolioAccount }) => {
  const router = useRouter();
  const { id } = account;
  const name = accountName(account);
  const { askForFile, isImporting } = useCsvImport(id);
  const { askToDelete, isDeleting } = useManualAccountDeletion(
    { accountId: id, name },
    router.back
  );

  const holdsTransactions =
    account.currency !== null && account.type !== "REAL_ESTATE";

  return (
    <View style={styles.groups}>
      <View>
        <RowGroup separatorInset={ICON_INSET}>
          <ActionRow
            icon="pencil"
            label={m.mobile_account_update_value()}
            onPress={() =>
              router.push({
                params: { accountId: id },
                pathname: "/new-asset",
              })
            }
          />
          {holdsTransactions ? (
            <ActionRow
              icon="plus"
              label={m.manual_transaction_add()}
              onPress={() =>
                router.push({
                  params: { id },
                  pathname: "/account/[id]/new-transaction",
                })
              }
            />
          ) : null}
          {holdsTransactions ? (
            <ActionRow
              icon="upload"
              isBusy={isImporting}
              label={m.manual_csv_import()}
              onPress={askForFile}
            />
          ) : null}
        </RowGroup>
        <Text size="footnote" style={styles.footer} tone="muted">
          {m.manual_account_value_description()}
        </Text>
      </View>
      <RowGroup>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              params: { id },
              pathname: "/account/[id]/settings",
            })
          }
          style={({ pressed }) => pressed && styles.pressed}
        >
          <ValueRow
            accessory="chevron-right"
            label={m.manual_account_name()}
            value={name}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isDeleting }}
          disabled={isDeleting}
          onPress={askToDelete}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <ValueRow label={m.manual_account_delete()} tone="destructive" />
        </Pressable>
      </RowGroup>
    </View>
  );
};
