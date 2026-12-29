import { minorAmountOf } from "@freenary/app-model/amount-input";
import { bankDayOf, todayLocal } from "@freenary/app-model/calendar-day";
import {
  MAX_MANUAL_DATE,
  MAX_MANUAL_TEXT_LENGTH,
  MIN_MANUAL_DATE,
} from "@freenary/domain/manual-transaction";
import { SPENDING_CATEGORIES } from "@freenary/domain/taxonomy";
import type { SpendingCategory } from "@freenary/domain/taxonomy";
import { ORPCError } from "@orpc/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Temporal } from "temporal-polyfill";

import { useCategoryLabel } from "@/entities/category";
import {
  invalidateBudgetData,
  transactionQueryOptions,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { client } from "@/shared/api";
import { formatAmountInput } from "@/shared/lib/format-currency";
import { showToast } from "@/shared/lib/toast";
import { useColors } from "@/shared/theme";
import {
  Form,
  FormDate,
  FormField,
  FormPicker,
  FormSection,
  ListMessage,
  Segmented,
  SheetHeader,
} from "@/shared/ui";

import { useAccount } from "../model/use-account";

const styles = StyleSheet.create({
  direction: { paddingHorizontal: 16, paddingTop: 8 },
  screen: { flex: 1 },
});

type Direction = "incoming" | "outgoing";

interface Draft {
  amount: string;
  counterparty: string;
  date: Temporal.PlainDate;
  description: string;
  direction: Direction;
}

type ChosenCategory = SpendingCategory | "automatic";

type Target =
  | { accountId: string; currency: string; kind: "create" }
  | { kind: "edit"; transaction: Transaction };

const EARLIEST = Temporal.PlainDate.from(MIN_MANUAL_DATE);
const LATEST = Temporal.PlainDate.from(MAX_MANUAL_DATE);

const REFUSALS = new Map([
  ["CONFLICT", m.manual_transaction_conflict],
  ["PRECONDITION_FAILED", m.manual_transaction_owes_nothing],
]);

const refusalOf = (error: Error): string => {
  const refusal =
    error instanceof ORPCError ? REFUSALS.get(error.code) : undefined;

  return (refusal ?? m.manual_transaction_save_error)();
};

const draftOf = (target: Target): Draft => {
  if (target.kind === "create") {
    return {
      amount: "",
      counterparty: "",
      date: todayLocal(),
      description: "",
      direction: "outgoing",
    };
  }

  const { amount, counterpartyName, currency, date, description } =
    target.transaction;

  return {
    amount: formatAmountInput(Math.abs(amount), currency),
    counterparty: counterpartyName ?? "",
    date: bankDayOf(date),
    description,
    direction: amount > 0 ? "incoming" : "outgoing",
  };
};

interface CategoryOption {
  label: string;
  value: ChosenCategory;
}

const useCategoryOptions = (): CategoryOption[] => {
  const labelOf = useCategoryLabel();
  const categories = SPENDING_CATEGORIES.map((category): CategoryOption => ({
    label: labelOf(category),
    value: category,
  })).toSorted((left, right) =>
    left.label.localeCompare(right.label, getLocale())
  );

  return [
    {
      label: m.mobile_account_category_auto(),
      value: "automatic",
    },
    ...categories,
  ];
};

const TransactionForm = ({ target }: { target: Target }) => {
  const colors = useColors();
  const router = useRouter();
  const categoryOptions = useCategoryOptions();
  const [draft, setDraft] = useState(() => draftOf(target));
  const [category, setCategory] = useState<ChosenCategory>("automatic");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const isEdit = target.kind === "edit";
  const currency = isEdit ? target.transaction.currency : target.currency;

  const magnitude = Math.abs(minorAmountOf(draft.amount, currency));
  const description = draft.description.trim();
  const amountError =
    Number.isFinite(magnitude) && magnitude > 0
      ? null
      : m.manual_transaction_amount_invalid();

  const descriptionError =
    description === "" ? m.manual_transaction_description_required() : null;

  const update = (patch: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const save = useMutation({
    mutationFn: async () => {
      const fields = {
        amountMinor: draft.direction === "outgoing" ? -magnitude : magnitude,
        counterpartyName: draft.counterparty.trim() || null,
        date: draft.date.toString(),
        description,
      };

      await (target.kind === "edit"
        ? client.portfolio.updateManualTransaction({
            ...fields,
            transactionId: target.transaction.id,
          })
        : client.portfolio.createManualTransaction({
            ...fields,
            accountId: target.accountId,
            category: category === "automatic" ? null : category,
          }));
    },
    onError: (error) => {
      showToast({ text: refusalOf(error), tone: "error" });
    },
    onSettled: () => invalidateBudgetData(),
    onSuccess: () => router.back(),
  });

  const handleSubmit = () => {
    setIsSubmitted(true);

    if (amountError === null && descriptionError === null) {
      save.mutate();
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      <SheetHeader
        submit={{
          isDisabled: save.isPending,
          label: m.manual_transaction_save(),
          onPress: handleSubmit,
        }}
        title={
          isEdit ? m.manual_transaction_edit() : m.manual_transaction_add()
        }
      />
      <View style={styles.direction}>
        <Segmented
          label={m.manual_transaction_direction()}
          onChange={(direction) => update({ direction })}
          segments={[
            {
              label: m.manual_transaction_direction_outgoing(),
              value: "outgoing",
            },
            {
              label: m.manual_transaction_direction_incoming(),
              value: "incoming",
            },
          ]}
          value={draft.direction}
        />
      </View>
      <Form>
        <FormSection footer={m.manual_transaction_add_description()}>
          <FormField
            error={isSubmitted ? amountError : null}
            keyboardType="decimal-pad"
            label={`${m.manual_transaction_amount()} (${currency})`}
            onChange={(amount) => update({ amount })}
            placeholder="0"
            value={draft.amount}
          />
          <FormDate
            label={m.manual_transaction_date()}
            max={LATEST}
            min={EARLIEST}
            onChange={(date) => update({ date })}
            value={draft.date}
          />
          <FormField
            error={isSubmitted ? descriptionError : null}
            label={m.manual_transaction_description()}
            maxLength={MAX_MANUAL_TEXT_LENGTH}
            onChange={(next) => update({ description: next })}
            value={draft.description}
          />
          <FormField
            label={m.mobile_account_counterparty()}
            maxLength={MAX_MANUAL_TEXT_LENGTH}
            onChange={(counterparty) => update({ counterparty })}
            placeholder={m.mobile_account_optional()}
            value={draft.counterparty}
          />
          {isEdit ? null : (
            <FormPicker
              label={m.budget_filter_category()}
              onChange={setCategory}
              options={categoryOptions}
              value={category}
            />
          )}
        </FormSection>
      </Form>
    </View>
  );
};

const Unavailable = ({ isPending }: { isPending: boolean }) => (
  <>
    <SheetHeader title={m.manual_transaction_add()} />
    {isPending ? null : (
      <ListMessage icon="circle-alert" title={m.bank_account_missing_title()} />
    )}
  </>
);

const EditTransaction = ({ transactionId }: { transactionId: string }) => {
  const { data: transaction, isPending } = useQuery(
    transactionQueryOptions(transactionId)
  );

  return transaction?.isManual ? (
    <TransactionForm target={{ kind: "edit", transaction }} />
  ) : (
    <Unavailable isPending={isPending} />
  );
};

const CreateTransaction = () => {
  const { account, id, overview } = useAccount();

  return account?.isManual && account.currency !== null ? (
    <TransactionForm
      target={{ accountId: id, currency: account.currency, kind: "create" }}
    />
  ) : (
    <Unavailable isPending={overview.isPending} />
  );
};

export const NewTransactionPage = () => {
  const { transactionId } = useLocalSearchParams<{ transactionId?: string }>();

  return transactionId === undefined ? (
    <CreateTransaction />
  ) : (
    <EditTransaction transactionId={transactionId} />
  );
};
