import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { accountTypeLabel, syncedLabel } from "@/entities/account";
import {
  confirmDisconnection,
  confirmEditAccess,
  useBankAccess,
  useDisconnectBank,
  useResyncBank,
} from "@/features/bank-connection";
import type {
  BankConnection,
  ConnectedAccount,
} from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, ListRow, ListSection, Menu, Spinner } from "@/shared/ui";
import type { MenuAction } from "@/shared/ui";

const styles = StyleSheet.create({
  menu: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 48,
  },
  menuSlot: { marginVertical: -12 },
});

const ICON_SIZE = 20;

export const AccountRow = ({
  detail,
  id,
  label,
}: {
  detail: string;
  id: string;
  label: string;
}) => {
  const router = useRouter();

  return (
    <ListRow
      accessory="chevron-right"
      detail={detail}
      label={label}
      onPress={() =>
        router.push({ params: { id }, pathname: "/account/[id]/settings" })
      }
    />
  );
};

const accountDetail = ({ inConsent, type }: ConnectedAccount): string =>
  inConsent ? accountTypeLabel(type) : m.bank_account_not_shared_detail();

const SectionMenu = ({
  actions,
  institution,
  isBusy,
}: {
  actions: readonly MenuAction[];
  institution: string;
  isBusy: boolean;
}) => {
  const colors = useColors();

  return (
    <View style={styles.menuSlot}>
      {isBusy ? (
        <View style={styles.menu}>
          <Spinner color={colors.mutedForeground} />
        </View>
      ) : (
        <Menu actions={actions} label={m.mobile_banks_actions({ institution })}>
          <View style={styles.menu}>
            <Icon
              color={colors.nativeTint}
              name="more-horizontal"
              size={ICON_SIZE}
            />
          </View>
        </Menu>
      )}
    </View>
  );
};

export const BankSection = ({ connection }: { connection: BankConnection }) => {
  const { accounts, institutionName: institution, lastSyncedAt } = connection;
  const isActive = connection.status === "ACTIVE";
  const { openingId, reconnect } = useBankAccess();
  const disconnect = useDisconnectBank();
  const resync = useResyncBank();
  const isBusy = openingId !== null || disconnect.isPending || resync.isPending;

  const openBank = () => {
    void reconnect(connection);
  };

  const signInAgain: MenuAction = {
    icon: "landmark",
    label: m.mobile_wealth_sign_in_again(),
    onPress: openBank,
  };

  const whileActive: MenuAction[] = [
    {
      icon: "sync",
      label: m.mobile_banks_sync(),
      onPress: () => resync.mutate(connection),
    },
    {
      icon: "landmark",
      label: m.bank_edit_access(),
      onPress: () => confirmEditAccess(institution, openBank),
    },
  ];

  const disconnection: MenuAction = {
    icon: "trash",
    isDestructive: true,
    label: m.mobile_account_disconnect_bank(),
    onPress: () =>
      confirmDisconnection({ accountCount: accounts.length, institution }, () =>
        disconnect.mutate(connection.id)
      ),
  };

  return (
    <ListSection
      action={
        <SectionMenu
          actions={[...(isActive ? whileActive : [signInAgain]), disconnection]}
          institution={institution}
          isBusy={isBusy}
        />
      }
      footer={isActive ? syncedLabel(lastSyncedAt) : m.mobile_banks_expired()}
      title={institution}
    >
      {accounts.map((account) => (
        <AccountRow
          detail={accountDetail(account)}
          id={account.id}
          key={account.id}
          label={account.name ?? accountTypeLabel(account.type)}
        />
      ))}
      {isActive ? null : (
        <ListRow
          isBusy={isBusy}
          label={signInAgain.label}
          onPress={openBank}
          tone="tint"
        />
      )}
    </ListSection>
  );
};
