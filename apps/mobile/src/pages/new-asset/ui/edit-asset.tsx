import { minorAmountOf } from "@freenary/app-model/amount-input";
import { MAX_ACCOUNT_NAME_LENGTH } from "@freenary/domain/account-name";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";

import { accountName } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client, orpc } from "@/shared/api";
import { formatAmountInput } from "@/shared/lib/format-currency";
import { showToast } from "@/shared/lib/toast";
import {
  Form,
  FormField,
  FormSection,
  ListMessage,
  SheetHeader,
} from "@/shared/ui";

const EditAssetForm = ({
  account,
  currency,
}: {
  account: PortfolioAccount;
  currency: string;
}) => {
  const router = useRouter();
  const savedName = accountName(account);
  const savedBalance = formatAmountInput(account.balanceMinor ?? 0, currency);
  const [name, setName] = useState(savedName);
  const [balance, setBalance] = useState(savedBalance);
  const balanceMinor = minorAmountOf(balance, currency);
  const isValid = Number.isFinite(balanceMinor);
  const isNameChanged = name.trim() !== savedName;
  const isBalanceChanged = balance !== savedBalance;

  const save = useMutation({
    mutationFn: async () => {
      if (isNameChanged) {
        await client.portfolio.renameAccount({
          accountId: account.id,
          name: name.trim() || null,
        });
      }

      if (isBalanceChanged) {
        await client.portfolio.setManualBalance({
          accountId: account.id,
          balanceMinor,
        });
      }
    },
    onError: () => {
      showToast({ text: m.manual_account_balance_error(), tone: "error" });
    },
    onSettled: () => invalidateBudgetData(),
    onSuccess: () => router.back(),
  });

  return (
    <>
      <SheetHeader
        submit={{
          isDisabled:
            save.isPending || !isValid || !(isNameChanged || isBalanceChanged),
          label: m.manual_account_balance_save(),
          onPress: () => save.mutate(),
        }}
        title={m.mobile_account_update_value()}
      />
      <Form>
        <FormSection footer={m.manual_account_value_description()}>
          <FormField
            label={m.manual_account_name()}
            maxLength={MAX_ACCOUNT_NAME_LENGTH}
            onChange={setName}
            value={name}
          />
          <FormField
            error={isValid ? null : m.manual_account_balance_invalid()}
            keyboardType="numbers-and-punctuation"
            label={`${m.manual_account_balance()} (${currency})`}
            onChange={setBalance}
            value={balance}
          />
        </FormSection>
      </Form>
    </>
  );
};

export const EditAsset = ({ accountId }: { accountId: string }) => {
  const overview = useQuery(orpc.portfolio.getOverview.queryOptions());
  const account = overview.data?.accounts.find(({ id }) => id === accountId);

  if (account?.isManual && account.currency !== null) {
    return <EditAssetForm account={account} currency={account.currency} />;
  }

  return (
    <>
      <SheetHeader title={m.mobile_account_update_value()} />
      {overview.isPending ? null : (
        <ListMessage
          icon="circle-alert"
          title={m.bank_account_missing_title()}
        />
      )}
    </>
  );
};
