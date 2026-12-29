import { bankDayOf } from "@freenary/app-model/calendar-day";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import { CategoryIcon, categoryLabel } from "@/entities/category";
import {
  transactionAmountText,
  transactionTitle,
} from "@/entities/transaction";
import type { TransactionToCheck } from "@/features/transaction-edit";
import { useTransactionsToCheck } from "@/features/transaction-edit";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { RADIUS, useColors } from "@/shared/theme";
import {
  Button,
  GroupedRow,
  Icon,
  ListMessage,
  SheetHeader,
  Text,
} from "@/shared/ui";

import { TransactionsSkeleton } from "./transactions-skeleton";

const styles = StyleSheet.create({
  choice: {
    alignItems: "center",
    borderRadius: RADIUS.control,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  choiceLabel: { flexShrink: 1 },
  choices: { flexDirection: "row", gap: 8 },
  confirm: {
    alignItems: "center",
    borderRadius: RADIUS.control,
    justifyContent: "center",
    minHeight: 44,
    width: 52,
  },
  content: { flexGrow: 1, paddingBottom: 32, paddingHorizontal: 16 },
  description: { paddingBottom: 16, paddingHorizontal: 8, paddingTop: 4 },
  dismiss: { marginTop: 16 },
  names: { flex: 1, gap: 1 },
  pressed: { opacity: 0.6 },
  row: { gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  summary: { alignItems: "center", flexDirection: "row", gap: 12 },
});

const metaOf = ({ accountName, date, reason }: TransactionToCheck): string => {
  const meta = {
    account: accountName,
    day: bankDayOf(date).toLocaleString(getLocale(), {
      day: "numeric",
      month: "short",
      weekday: "short",
    }),
  };

  return reason === "unknown-destination"
    ? m.to_check_row_meta_unknown_destination(meta)
    : m.to_check_row_meta(meta);
};

const ToCheckRow = ({
  onChoose,
  onConfirm,
  transaction,
}: {
  onChoose: () => void;
  onConfirm: () => void;
  transaction: TransactionToCheck;
}) => {
  const colors = useColors();
  const title = transactionTitle(transaction);
  const category = categoryLabel(transaction.category);

  return (
    <View style={styles.row}>
      <View style={styles.summary}>
        <CategoryIcon category={transaction.category} />
        <View style={styles.names}>
          <Text weight="medium">{title}</Text>
          <Text size="footnote" tone="muted">
            {metaOf(transaction)}
          </Text>
        </View>
        <Text
          tabular
          tone={transaction.amount > 0 ? "success" : "default"}
          weight="medium"
        >
          {transactionAmountText(transaction)}
        </Text>
      </View>
      <View style={styles.choices}>
        <Pressable
          accessibilityLabel={m.mobile_transaction_category_picker_change({
            category,
            title,
          })}
          accessibilityRole="button"
          onPress={onChoose}
          style={({ pressed }) => [
            styles.choice,
            { backgroundColor: colors.wash },
            pressed && styles.pressed,
          ]}
        >
          <Text size="callout" style={styles.choiceLabel} weight="medium">
            {category}
          </Text>
          <Icon color={colors.foreground} name="chevrons-up-down" size={16} />
        </Pressable>
        <Pressable
          accessibilityLabel={m.to_check_looks_right({ title })}
          accessibilityRole="button"
          onPress={onConfirm}
          style={({ pressed }) => [
            styles.confirm,
            { backgroundColor: colors.foreground },
            pressed && styles.pressed,
          ]}
        >
          <Icon color={colors.background} name="check" size={20} />
        </Pressable>
      </View>
    </View>
  );
};

export const ToCheckPage = () => {
  const router = useRouter();
  const colors = useColors();
  const { clear, confirm, isClearing, list, transactions } =
    useTransactionsToCheck();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    await list.refetch();
    setIsRefreshing(false);
  };

  const empty = () => {
    if (list.isPending) {
      return <TransactionsSkeleton />;
    }

    return list.isError ? (
      <ListMessage
        action={{
          label: m.to_check_retry(),
          loading: list.isFetching,
          onPress: () => {
            void refresh();
          },
        }}
        icon="circle-alert"
        title={m.to_check_error()}
      />
    ) : (
      <ListMessage
        icon="circle-check"
        text={m.mobile_to_check_done_text()}
        title={m.mobile_to_check_done_title()}
      />
    );
  };

  const hasRows = transactions.length > 0;

  return (
    <>
      <SheetHeader title={m.to_check_title()} />
      <FlatList
        ListEmptyComponent={empty()}
        ListFooterComponent={
          hasRows ? (
            <Button
              label={m.to_check_dismiss_all()}
              loading={isClearing}
              onPress={() =>
                clear(undefined, { onSuccess: () => router.back() })
              }
              style={styles.dismiss}
              variant="ghost"
            />
          ) : undefined
        }
        ListHeaderComponent={
          hasRows ? (
            <View style={styles.description}>
              <Text size="callout" tone="muted">
                {m.to_check_description({ count: transactions.length })}
              </Text>
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        data={transactions}
        keyExtractor={(transaction) => transaction.id}
        onRefresh={() => {
          void refresh();
        }}
        refreshing={isRefreshing}
        renderItem={({ index, item: transaction }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === transactions.length - 1}
            separatorInset={0}
          >
            <ToCheckRow
              onChoose={() =>
                router.push({
                  params: { transactionId: transaction.id },
                  pathname: "/transaction-category",
                })
              }
              onConfirm={() => confirm(transaction)}
              transaction={transaction}
            />
          </GroupedRow>
        )}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
