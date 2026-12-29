import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";

import { accountKindLabel, accountName } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { ListRow, ListScreen, ListSection, OfflineBanner } from "@/shared/ui";

import { AccountRow, BankSection } from "./bank-section";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";

const INLINE = { errorShownInline: true };

export const BanksSettingsPage = () => {
  const router = useRouter();
  const banks = useQuery({
    ...orpc.bankConnection.listConnections.queryOptions(),
    meta: INLINE,
  });

  const { data: overview } = useQuery({
    ...orpc.portfolio.getOverview.queryOptions(),
    meta: INLINE,
  });

  const manual = overview?.accounts.filter(({ isManual }) => isManual) ?? [];

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_banks() }} />
      <ListScreen>
        <OfflineBanner loadedAt={banks.dataUpdatedAt} />
        {banks.isPending ? (
          <LoadingRows label={m.settings_bank_accounts_loading()} />
        ) : null}
        {banks.isError && banks.data === undefined ? (
          <LoadError query={banks} title={m.mobile_banks_load_error()} />
        ) : null}
        {banks.data?.connections.map((connection) => (
          <BankSection connection={connection} key={connection.id} />
        ))}
        {manual.length > 0 ? (
          <ListSection title={m.manual_account_institution()}>
            {manual.map((account) => (
              <AccountRow
                detail={accountKindLabel(account)}
                id={account.id}
                key={account.id}
                label={accountName(account)}
              />
            ))}
          </ListSection>
        ) : null}
        <ListSection
          footer={
            banks.data?.connections.length === 0
              ? m.settings_bank_accounts_empty()
              : undefined
          }
        >
          <ListRow
            label={m.settings_bank_accounts_connect()}
            onPress={() => router.push("/connect-bank")}
            tone="tint"
          />
          <ListRow
            label={m.mobile_banks_add_asset()}
            onPress={() => router.push("/new-asset")}
            tone="tint"
          />
        </ListSection>
      </ListScreen>
    </>
  );
};
