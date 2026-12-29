import { Stack } from "expo-router";
import { useState } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import { categoryLabel } from "@/entities/category";
import {
  invalidateBudgetData,
  TransactionDayHeader,
  useAccountNames,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { EditableTransactionRow } from "@/features/transaction-edit";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { GroupedRow, ListMessage, OfflineBanner, Skeleton } from "@/shared/ui";

import { useCategoryMonth } from "../model/use-category-month";
import { BudgetSkeleton } from "./budget-skeleton";
import { CategorySummary } from "./category-summary";

const ICON_INSET = 68;
const LOAD_MORE_AT = 0.6;
const LIST_SKELETON_HEIGHT = 190;

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 48,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  gap: { height: 20 },
  more: { paddingTop: 20 },
});

const showMerchant = (merchant: string) =>
  showTransactions({
    filters: [{ field: "company", operator: "is", values: [merchant] }],
  });

const SectionGap = ({
  leadingItem,
  trailingSection,
}: {
  leadingItem?: Transaction;
  trailingSection?: object;
}) => (leadingItem && trailingSection ? <View style={styles.gap} /> : null);

export const BudgetCategoryPage = () => {
  const colors = useColors();
  const accountNames = useAccountNames();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { category, days, loadMore, month, overview, query } =
    useCategoryMonth();

  const refresh = async () => {
    setIsRefreshing(true);
    await invalidateBudgetData();
    setIsRefreshing(false);
  };

  const empty = () => {
    if (query.isPending) {
      return overview.data ? (
        <Skeleton height={LIST_SKELETON_HEIGHT} radius={22} />
      ) : (
        <BudgetSkeleton />
      );
    }

    return query.isError ? (
      <ListMessage
        action={{
          label: m.query_error_retry(),
          loading: query.isFetching,
          onPress: () => {
            void query.refetch();
            void overview.refetch();
          },
        }}
        icon="circle-alert"
        title={m.budget_transactions_load_error_title()}
      />
    ) : (
      <ListMessage icon="receipt" title={m.mobile_budget_category_none()} />
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: categoryLabel(category) }} />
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
            <OfflineBanner loadedAt={query.dataUpdatedAt} />
            {overview.data ? (
              <CategorySummary
                category={category}
                month={month}
                overview={overview.data}
              />
            ) : null}
          </>
        }
        SectionSeparatorComponent={SectionGap}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(transaction) => transaction.id}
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
              meta={accountNames.get(transaction.accountId ?? "")}
              onShowMerchant={showMerchant}
              transaction={transaction}
            />
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <TransactionDayHeader label={section.label} totals={section.totals} />
        )}
        sections={days}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
