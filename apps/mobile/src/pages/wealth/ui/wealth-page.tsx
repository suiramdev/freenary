import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { orpc, useIsServerReachable } from "@/shared/api";
import { useColors } from "@/shared/theme";
import { Banner, OfflineBanner } from "@/shared/ui";

import { AssetClasses } from "./asset-classes";
import { BankGroups, PausedBanks } from "./bank-groups";
import { Holdings } from "./holdings";
import { NoWealth } from "./no-wealth";
import { WealthHero } from "./wealth-hero";
import { WealthSkeleton } from "./wealth-skeleton";

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  screen: { flex: 1 },
});

export const WealthPage = () => {
  const colors = useColors();
  const isReachable = useIsServerReachable();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const overview = useQuery({
    ...orpc.portfolio.getOverview.queryOptions(),
    meta: { errorShownInline: true },
  });

  if (overview.data?.accounts.length === 0) {
    return <NoWealth />;
  }

  const refresh = async () => {
    setIsRefreshing(true);
    await invalidateBudgetData();
    setIsRefreshing(false);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <WealthHero isPending={overview.isPending} overview={overview.data} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refresh();
            }}
            refreshing={isRefreshing}
            tintColor={colors.mutedForeground}
          />
        }
      >
        <OfflineBanner loadedAt={overview.dataUpdatedAt} />
        {overview.isPending ? <WealthSkeleton /> : null}
        {overview.isError && !overview.data && isReachable ? (
          <Banner
            action={{
              label: m.query_error_retry(),
              loading: overview.isFetching,
              onPress: () => {
                void overview.refetch();
              },
            }}
            title={m.wealth_error()}
            tone="error"
          />
        ) : null}
        {overview.data ? (
          <>
            <PausedBanks />
            <AssetClasses overview={overview.data} />
            <BankGroups overview={overview.data} />
            <Holdings accounts={overview.data.accounts} />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
};
