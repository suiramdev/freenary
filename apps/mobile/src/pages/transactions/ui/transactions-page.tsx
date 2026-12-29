import { singleValueOf } from "@freenary/app-model/transaction-filter-list";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, SectionList, StyleSheet, View } from "react-native";

import { TransactionDayHeader, useAccountNames } from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { EditableTransactionRow } from "@/features/transaction-edit";
import {
  ActiveFilterChips,
  clearTransactionFilters,
  hasActiveFilters,
  showTransactions,
  useTransactionFilters,
} from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useIsServerReachable } from "@/shared/api";
import { useColors } from "@/shared/theme";
import { GroupedRow, ListMessage, OfflineBanner, Skeleton } from "@/shared/ui";

import type { DaySection } from "../model/day-sections";
import { useTransactionList } from "../model/use-transaction-list";
import { SearchField } from "./search-field";
import { TransactionsHeader } from "./transactions-header";
import { TransactionsSkeleton } from "./transactions-skeleton";

const ICON_INSET = 68;
const LOAD_MORE_AT = 0.6;

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 32, paddingHorizontal: 16 },
  gap: { height: 20 },
  more: { paddingTop: 20 },
  offline: { paddingBottom: 18 },
});

const showMerchant = (merchant: string) =>
  showTransactions({
    filters: [{ field: "company", operator: "is", values: [merchant] }],
  });

const emptyText = (search: string, isFiltered: boolean): string => {
  if (search !== "") {
    return isFiltered
      ? m.mobile_transactions_none_both({ search })
      : m.mobile_transactions_none_search({ search });
  }

  return isFiltered
    ? m.mobile_transactions_none_filters()
    : m.mobile_transactions_none_yet();
};

const NoTransactions = () => {
  const router = useRouter();
  const filters = useTransactionFilters();
  const search = filters.search.trim();
  const isFiltered = hasActiveFilters(filters);
  const isNarrowed = isFiltered || search !== "";

  return (
    <ListMessage
      action={
        isNarrowed
          ? {
              label: m.budget_filter_clear_all(),
              onPress: clearTransactionFilters,
            }
          : {
              label: m.mobile_transactions_connect(),
              onPress: () => router.push("/connect-bank"),
            }
      }
      icon={isNarrowed ? "search" : "receipt"}
      text={emptyText(search, isFiltered)}
      title={m.budget_transactions_empty_title()}
    />
  );
};

const SectionGap = ({
  leadingItem,
  trailingSection,
}: {
  leadingItem?: Transaction;
  trailingSection?: DaySection;
}) => (leadingItem && trailingSection ? <View style={styles.gap} /> : null);

export const TransactionsPage = () => {
  const router = useRouter();
  const colors = useColors();
  const isReachable = useIsServerReachable();
  const { loadMore, query, sections } = useTransactionList();
  const { filters } = useTransactionFilters();
  const accountNames = useAccountNames();
  const isOneCategory = singleValueOf(filters, "category") !== null;
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    await query.refetch();
    setIsRefreshing(false);
  };

  const empty = () => {
    if (query.isPending) {
      return <TransactionsSkeleton />;
    }

    return query.isError ? (
      <ListMessage
        action={{
          label: m.query_error_retry(),
          loading: query.isFetching,
          onPress: () => {
            void query.refetch();
          },
        }}
        icon="circle-alert"
        title={m.budget_transactions_load_error_title()}
      />
    ) : (
      <NoTransactions />
    );
  };

  return (
    <>
      <TransactionsHeader />
      <SectionList
        ListEmptyComponent={empty()}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <View style={styles.more}>
              <Skeleton height={64} radius={22} />
            </View>
          ) : undefined
        }
        ListHeaderComponent={
          <>
            {Platform.OS === "android" ? <SearchField /> : null}
            <View style={!isReachable && styles.offline}>
              <OfflineBanner loadedAt={query.dataUpdatedAt} />
            </View>
            <ActiveFilterChips
              onOpen={() => router.push("/transaction-filters")}
            />
          </>
        }
        SectionSeparatorComponent={SectionGap}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(transaction) => transaction.id}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onEndReached={loadMore}
        onEndReachedThreshold={LOAD_MORE_AT}
        onRefresh={() => {
          void refresh();
        }}
        refreshing={isRefreshing}
        renderItem={({ index, item: transaction, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            separatorInset={ICON_INSET}
          >
            <EditableTransactionRow
              meta={
                isOneCategory
                  ? accountNames.get(transaction.accountId ?? "")
                  : undefined
              }
              onShowMerchant={showMerchant}
              transaction={transaction}
            />
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <TransactionDayHeader label={section.label} totals={section.totals} />
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
