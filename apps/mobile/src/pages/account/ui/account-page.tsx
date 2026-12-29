import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import { accountName } from "@/entities/account";
import {
  invalidateBudgetData,
  TransactionDayHeader,
} from "@/entities/transaction";
import { EditableTransactionRow } from "@/features/transaction-edit";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { GroupedRow, ListMessage, OfflineBanner, Skeleton } from "@/shared/ui";

import { useAccount } from "../model/use-account";
import { useAccountTransactions } from "../model/use-account-transactions";
import { AccountHero } from "./account-hero";
import { ManualActions } from "./manual-actions";
import { TransactionsLoading } from "./transactions-loading";

const ICON_INSET = 68;
const LOAD_MORE_AT = 0.6;
const FALLBACK_CURRENCY = "EUR";

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 48,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  laterDay: { paddingTop: 20 },
  more: { paddingTop: 20 },
  screen: { flex: 1 },
});

const showMerchant = (merchant: string) =>
  showTransactions({
    filters: [{ field: "company", operator: "is", values: [merchant] }],
  });

const TransactionsMessage = ({
  query,
}: {
  query: ReturnType<typeof useAccountTransactions>["query"];
}) => {
  if (query.isPending) {
    return <TransactionsLoading />;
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
    <ListMessage icon="receipt" title={m.mobile_account_transactions_empty()} />
  );
};

const AccountMessage = ({
  overview,
}: {
  overview: ReturnType<typeof useAccount>["overview"];
}) => {
  const router = useRouter();

  if (overview.isPending) {
    return <TransactionsLoading />;
  }

  return overview.data ? (
    <ListMessage
      action={{
        label: m.mobile_account_not_found_back(),
        onPress: () => router.dismissTo("/wealth"),
      }}
      icon="landmark"
      text={m.bank_account_missing_description()}
      title={m.bank_account_missing_title()}
    />
  ) : (
    <ListMessage
      action={{
        label: m.query_error_retry(),
        loading: overview.isFetching,
        onPress: () => {
          void overview.refetch();
        },
      }}
      icon="circle-alert"
      title={m.home_accounts_error()}
    />
  );
};

export const AccountPage = () => {
  const colors = useColors();
  const { account, connection, id, overview } = useAccount();
  const { days, loadMore, query } = useAccountTransactions(id);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isProperty = account?.type === "REAL_ESTATE";

  const refresh = async () => {
    setIsRefreshing(true);
    await invalidateBudgetData();
    setIsRefreshing(false);
  };

  const empty = () => {
    if (!account) {
      return <AccountMessage overview={overview} />;
    }

    return account.isManual && (isProperty || query.isSuccess) ? undefined : (
      <TransactionsMessage query={query} />
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      <Stack.Screen
        options={{
          headerShown: false,
          title: account ? accountName(account) : m.nav_bank_account(),
        }}
      />
      <AccountHero
        account={account}
        connection={connection}
        isPending={overview.isPending}
        reportingCurrency={overview.data?.currency ?? FALLBACK_CURRENCY}
      />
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
            <OfflineBanner loadedAt={overview.dataUpdatedAt} />
            {account?.isManual ? <ManualActions account={account} /> : null}
          </>
        }
        contentContainerStyle={styles.content}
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
              onShowMerchant={showMerchant}
              transaction={transaction}
            />
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <View style={section.key !== days[0]?.key && styles.laterDay}>
            <TransactionDayHeader
              label={section.label}
              totals={section.totals}
            />
          </View>
        )}
        sections={account ? days : []}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
};
