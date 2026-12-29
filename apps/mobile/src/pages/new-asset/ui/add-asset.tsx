import { minorAmountOf } from "@freenary/app-model/amount-input";
import { MAX_ACCOUNT_NAME_LENGTH } from "@freenary/domain/account-name";
import { PROVIDER_ACCOUNT_TYPES } from "@freenary/domain/provider-account-types";
import type { ProviderAccountType } from "@freenary/domain/provider-account-types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { manualTypeLabel } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { useColors } from "@/shared/theme";
import {
  Form,
  FormField,
  FormPicker,
  FormSection,
  SheetHeader,
  Text,
} from "@/shared/ui";

const FALLBACK_CURRENCY = "EUR";

const styles = StyleSheet.create({
  intro: { paddingHorizontal: 24, paddingTop: 8 },
  screen: { flex: 1 },
});

const typeOptions = () =>
  PROVIDER_ACCOUNT_TYPES.map((type) => ({
    label: manualTypeLabel(type),
    value: type,
  })).toSorted((left, right) =>
    left.label.localeCompare(right.label, getLocale())
  );

export const AddAsset = () => {
  const colors = useColors();
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<ProviderAccountType>("REAL_ESTATE");
  const [balance, setBalance] = useState("");
  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const currencies = useQuery(
    orpc.settings.getReportingCurrency.queryOptions()
  );

  const currency =
    chosenCurrency ?? currencies.data?.currency ?? FALLBACK_CURRENCY;

  const balanceMinor = minorAmountOf(balance, currency);
  const nameError =
    name.trim() === "" ? m.manual_account_name_required() : null;

  const balanceError = Number.isFinite(balanceMinor)
    ? null
    : m.manual_account_balance_invalid();

  const create = useMutation(
    orpc.portfolio.createManualAccount.mutationOptions({
      onError: () => {
        showToast({ text: m.manual_account_create_error(), tone: "error" });
      },
      onSettled: () => invalidateBudgetData(),
      onSuccess: ({ accountId }) => {
        router.back();
        router.push({
          params: { id: accountId },
          pathname: "/account/[id]",
        });
      },
    })
  );

  const handleSubmit = () => {
    setIsSubmitted(true);

    if (nameError === null && balanceError === null) {
      create.mutate({ balanceMinor, currency, name: name.trim(), type });
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      <SheetHeader
        submit={{
          isDisabled: create.isPending,
          label: m.manual_account_create(),
          onPress: handleSubmit,
        }}
        title={m.manual_account_add()}
      />
      <Text size="callout" style={styles.intro} tone="muted">
        {m.manual_account_add_description()}
      </Text>
      <Form>
        <FormSection>
          <FormField
            error={isSubmitted ? nameError : null}
            label={m.manual_account_name()}
            maxLength={MAX_ACCOUNT_NAME_LENGTH}
            onChange={setName}
            value={name}
          />
          <FormPicker
            label={m.manual_account_type()}
            onChange={setType}
            options={typeOptions()}
            value={type}
          />
          <FormField
            error={isSubmitted ? balanceError : null}
            keyboardType="numbers-and-punctuation"
            label={m.manual_account_balance()}
            onChange={setBalance}
            placeholder="0"
            value={balance}
          />
          <FormPicker
            label={m.manual_account_currency()}
            onChange={setChosenCurrency}
            options={(currencies.data?.options ?? [currency]).map((code) => ({
              label: code,
              value: code,
            }))}
            value={currency}
          />
        </FormSection>
      </Form>
    </View>
  );
};
