import { bankDayOf } from "@freenary/app-model/calendar-day";
import { numberFormat } from "@freenary/domain/number-format";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { CategoryIcon, categoryLabel } from "@/entities/category";
import {
  exchangeRateOf,
  isExcluded,
  originalAmountOf,
  originalAmountText,
  transactionAmountText,
  transactionQueryOptions,
  transactionSpokenLabel,
  transactionTitle,
  useAccountNames,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { useManualDeletion } from "@/features/transaction-edit";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { RowGroup, SheetHeader, Text, ValueRow } from "@/shared/ui";

import { ExclusionSection } from "./exclusion-section";
import { TransactionProblem, TransactionSkeleton } from "./transaction-states";

const HERO_ICON_SIZE = 64;

const RATE_FORMAT: Intl.NumberFormatOptions = {
  maximumFractionDigits: 4,
  maximumSignificantDigits: 4,
  roundingPriority: "morePrecision",
};

const styles = StyleSheet.create({
  centered: { textAlign: "center" },
  content: { gap: 20, padding: 16, paddingBottom: 48 },
  hero: { alignItems: "center", gap: 2, paddingBottom: 4 },
  heroAmount: { marginTop: 12 },
  hint: { paddingHorizontal: 16 },
  pressed: { opacity: 0.6 },
  section: { gap: 8 },
});

const Hero = ({ transaction }: { transaction: Transaction }) => (
  <View
    accessibilityLabel={transactionSpokenLabel(transaction)}
    accessible
    style={styles.hero}
  >
    <CategoryIcon category={transaction.category} size={HERO_ICON_SIZE} />
    <Text
      adjustsFontSizeToFit
      numberOfLines={1}
      size="largeTitle"
      style={styles.heroAmount}
      tabular
      tone={
        transaction.amount > 0 && !isExcluded(transaction)
          ? "success"
          : "default"
      }
      weight="semibold"
    >
      {transactionAmountText(transaction)}
    </Text>
    <Text style={styles.centered} tone="muted">
      {transactionTitle(transaction)}
    </Text>
  </View>
);

const rateText = (transaction: Transaction): string | null => {
  const original = originalAmountOf(transaction);
  const rate = exchangeRateOf(transaction);

  return original && rate !== null
    ? m.budget_detail_exchange_rate_value({
        from: original.currency,
        rate: numberFormat(getLocale(), RATE_FORMAT).format(rate),
        to: transaction.currency,
      })
    : null;
};

const ExchangeSection = ({ transaction }: { transaction: Transaction }) => {
  const original = originalAmountText(transaction);
  const rate = rateText(transaction);
  const fee = transaction.exchangeFeeMinor ?? 0;

  if (original === null && fee <= 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <RowGroup>
        {original ? (
          <ValueRow
            label={m.budget_detail_original_amount_label()}
            value={original}
          />
        ) : null}
        {rate ? (
          <ValueRow
            label={m.budget_detail_exchange_rate_label()}
            value={rate}
          />
        ) : null}
        {fee > 0 ? (
          <ValueRow
            label={m.budget_detail_exchange_cost_label()}
            value={formatCurrency(fee, transaction.currency)}
          />
        ) : null}
      </RowGroup>
      {fee > 0 ? (
        <View style={styles.hint}>
          <Text size="footnote" tone="muted">
            {m.budget_detail_exchange_cost_hint()}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const ManualSection = ({
  accountId,
  transactionId,
}: {
  accountId: string;
  transactionId: string;
}) => {
  const router = useRouter();
  const { askToDelete, isDeleting } = useManualDeletion(
    transactionId,
    router.back
  );

  return (
    <RowGroup>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            params: { id: accountId, transactionId },
            pathname: "/account/[id]/new-transaction",
          })
        }
        style={({ pressed }) => pressed && styles.pressed}
      >
        <ValueRow label={m.manual_transaction_edit()} tone="tint" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={isDeleting}
        onPress={askToDelete}
        style={({ pressed }) => (pressed || isDeleting) && styles.pressed}
      >
        <ValueRow label={m.manual_transaction_delete()} tone="destructive" />
      </Pressable>
    </RowGroup>
  );
};

const TransactionDetails = ({
  accountName,
  transaction,
}: {
  accountName: string | null;
  transaction: Transaction;
}) => {
  const router = useRouter();
  const { description, id } = transaction;
  const category = categoryLabel(transaction.category);

  return (
    <>
      <Hero transaction={transaction} />
      <RowGroup>
        <Pressable
          accessibilityLabel={m.budget_category_picker_trigger({ category })}
          accessibilityRole="button"
          onPress={() =>
            router.push({
              params: { transactionId: id },
              pathname: "/transaction-category",
            })
          }
          style={({ pressed }) => pressed && styles.pressed}
        >
          <ValueRow
            accessory="chevron-right"
            label={m.budget_detail_category_label()}
            value={category}
          />
        </Pressable>
        <ValueRow
          label={m.budget_detail_date_label()}
          value={bankDayOf(transaction.date).toLocaleString(getLocale(), {
            day: "numeric",
            month: "long",
            weekday: "short",
            year: "numeric",
          })}
        />
        {accountName ? (
          <ValueRow
            label={m.budget_filter_field_account()}
            value={accountName}
          />
        ) : null}
        {description && description !== transactionTitle(transaction) ? (
          <ValueRow
            label={m.budget_detail_description_label()}
            value={description}
          />
        ) : null}
      </RowGroup>
      <ExchangeSection transaction={transaction} />
      <ExclusionSection transaction={transaction} />
      {transaction.isManual === true ? (
        <ManualSection accountId={transaction.accountId} transactionId={id} />
      ) : null}
    </>
  );
};

export const TransactionPage = () => {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery(transactionQueryOptions(id));
  const accountNames = useAccountNames();

  const body = () => {
    if (query.data) {
      return (
        <TransactionDetails
          accountName={accountNames.get(query.data.accountId ?? "") ?? null}
          transaction={query.data}
        />
      );
    }

    return query.isPending ? (
      <TransactionSkeleton />
    ) : (
      <TransactionProblem query={query} />
    );
  };

  return (
    <>
      <SheetHeader title={m.budget_detail_title()} />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.nativeGround }}
      >
        {body()}
      </KeyboardAwareScrollView>
    </>
  );
};
