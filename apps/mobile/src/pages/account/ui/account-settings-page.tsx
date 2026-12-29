import { MAX_ACCOUNT_NAME_LENGTH } from "@freenary/domain/account-name";
import { MAX_EXCLUSION_REASON_LENGTH } from "@freenary/domain/exclusion-scope";
import { useMutation } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";

import {
  accountName,
  accountKindLabel,
  institutionLabel,
} from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import {
  confirmAccountDeletion,
  confirmDisconnection,
  confirmEditAccess,
  connectedAccountLabel,
  useBankAccess,
  useDeleteAccounts,
  useDisconnectBank,
} from "@/features/bank-connection";
import type {
  BankConnection,
  ConnectedAccount,
} from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import {
  Form,
  FormField,
  FormRow,
  FormSection,
  FormSwitch,
  ListMessage,
  SheetHeader,
} from "@/shared/ui";

import { useAccount } from "../model/use-account";
import { useAccountExclusion } from "../model/use-account-exclusion";
import { useManualAccountDeletion } from "../model/use-manual-account-deletion";

const maskIban = (iban: string): string => {
  const compact = iban.replaceAll(/\s/gu, "");

  return `${compact.slice(0, 4)} •••• ${compact.slice(-4)}`;
};

const DetailsSection = ({
  account,
  iban,
}: {
  account: PortfolioAccount;
  iban: string | null | undefined;
}) => {
  const savedName = accountName(account);
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft ?? savedName;
  const rename = useMutation(
    orpc.portfolio.renameAccount.mutationOptions({
      onError: () => {
        showToast({ text: m.bank_account_rename_error(), tone: "error" });
      },
      onSettled: () => invalidateBudgetData(),
      onSuccess: () => setDraft(null),
    })
  );

  return (
    <FormSection
      footer={
        account.isManual ? undefined : m.bank_account_rename_description()
      }
    >
      <FormField
        isDisabled={rename.isPending}
        label={m.bank_account_rename_label()}
        maxLength={MAX_ACCOUNT_NAME_LENGTH}
        onChange={setDraft}
        placeholder={account.bankName ?? undefined}
        value={name}
      />
      {name.trim() === savedName ? null : (
        <FormRow
          label={m.bank_account_rename_confirm()}
          onPress={() =>
            rename.mutate({ accountId: account.id, name: name.trim() || null })
          }
          tone="tint"
        />
      )}
      <FormRow
        label={m.settings_bank_account_detail_type()}
        value={accountKindLabel(account)}
      />
      {account.currency === null ? null : (
        <FormRow
          label={m.settings_bank_account_detail_currency()}
          value={account.currency}
        />
      )}
      {iban ? (
        <FormRow
          label={m.settings_bank_account_detail_iban()}
          value={maskIban(iban)}
        />
      ) : null}
    </FormSection>
  );
};

const ExclusionSection = ({ account }: { account: PortfolioAccount }) => {
  const { change, isExcluded, isPending, reason } =
    useAccountExclusion(account);

  const savedReason = reason ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const shownReason = draft ?? savedReason;

  return (
    <FormSection footer={m.bank_account_exclude_description()}>
      <FormSwitch
        disabled={isPending}
        label={m.bank_account_exclude_label()}
        onChange={(next) => change({ isExcluded: next })}
        value={isExcluded}
      />
      {isExcluded ? (
        <FormField
          isDisabled={isPending}
          label={m.exclusion_reason_label()}
          maxLength={MAX_EXCLUSION_REASON_LENGTH}
          onChange={setDraft}
          placeholder={m.exclusion_reason_placeholder()}
          value={shownReason}
        />
      ) : null}
      {isExcluded && shownReason.trim() !== savedReason ? (
        <FormRow
          label={m.exclusion_reason_save()}
          onPress={() =>
            change(
              { isExcluded: true, reason: shownReason.trim() || null },
              { onSuccess: () => setDraft(null) }
            )
          }
          tone="tint"
        />
      ) : null}
    </FormSection>
  );
};

const BankSection = ({
  connected,
  connection,
}: {
  connected: ConnectedAccount | undefined;
  connection: BankConnection;
}) => {
  const router = useRouter();
  const { openingId, reconnect } = useBankAccess();
  const leave = () => router.dismissTo("/wealth");
  const disconnect = useDisconnectBank({ onDisconnected: leave });
  const remove = useDeleteAccounts({ onDeleted: leave });
  const { accounts, institutionName: institution, status } = connection;
  const isBusy = openingId !== null || disconnect.isPending || remove.isPending;

  const openBank = () => {
    void reconnect(connection);
  };

  const signInAgain = () => {
    if (status === "ACTIVE") {
      confirmEditAccess(institution, openBank);
    } else {
      openBank();
    }
  };

  return (
    <FormSection title={institution}>
      <FormRow
        label={m.mobile_wealth_sign_in_again()}
        onPress={isBusy ? undefined : signInAgain}
        tone="tint"
      />
      {connected && !connected.inConsent ? (
        <FormRow
          label={m.bank_account_delete()}
          onPress={
            isBusy
              ? undefined
              : () =>
                  confirmAccountDeletion(
                    {
                      account: connectedAccountLabel(connected),
                      transactionCount: connected.transactionCount,
                    },
                    () => remove.mutate([connected.id])
                  )
          }
          tone="destructive"
        />
      ) : null}
      <FormRow
        label={m.mobile_account_disconnect_bank()}
        onPress={
          isBusy
            ? undefined
            : () =>
                confirmDisconnection(
                  { accountCount: accounts.length, institution },
                  () => disconnect.mutate(connection.id)
                )
        }
        tone="destructive"
      />
    </FormSection>
  );
};

const ManualSection = ({ account }: { account: PortfolioAccount }) => {
  const router = useRouter();
  const { askToDelete, isDeleting } = useManualAccountDeletion(
    { accountId: account.id, name: accountName(account) },
    () => router.dismissTo("/wealth")
  );

  return (
    <FormSection title={institutionLabel(account)}>
      <FormRow
        label={m.mobile_account_update_value()}
        onPress={() =>
          router.push({
            params: { accountId: account.id },
            pathname: "/new-asset",
          })
        }
        tone="tint"
      />
      <FormRow
        label={m.manual_account_delete()}
        onPress={isDeleting ? undefined : askToDelete}
        tone="destructive"
      />
    </FormSection>
  );
};

export const AccountSettingsPage = () => {
  const { account, connected, connection, overview } = useAccount();
  const { presentation } = useLocalSearchParams<{ presentation?: "sheet" }>();
  const title = account ? accountName(account) : m.nav_bank_account();

  return (
    <>
      {presentation === "sheet" ? (
        <SheetHeader title={title} />
      ) : (
        <Stack.Screen options={{ title }} />
      )}
      {account ? (
        <Form>
          <DetailsSection account={account} iban={connected?.iban} />
          <ExclusionSection account={account} />
          {connection ? (
            <BankSection connected={connected} connection={connection} />
          ) : null}
          {account.isManual ? <ManualSection account={account} /> : null}
        </Form>
      ) : null}
      {account || overview.isPending ? null : (
        <ScrollView contentInsetAdjustmentBehavior="automatic">
          <ListMessage
            icon="landmark"
            text={m.bank_account_missing_description()}
            title={m.bank_account_missing_title()}
          />
        </ScrollView>
      )}
    </>
  );
};
