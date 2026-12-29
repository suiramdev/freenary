import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { EmptyState, ListMessage, OfflineBanner } from "@/shared/ui";

import { recurringQueryOptions } from "../model/recurring-query";
import {
  forgetRecurringFilter,
  useRecurringFilter,
} from "../model/use-recurring-filter";
import { FilterChips } from "./filter-chips";
import { renderFilterMenu } from "./filter-menu";
import { RecurringOverview } from "./recurring-overview";
import { RecurringSkeleton } from "./recurring-skeleton";

const styles = StyleSheet.create({
  content: { gap: 16, padding: 16, paddingBottom: 48, paddingTop: 12 },
});

export const RecurringPage = () => {
  const colors = useColors();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const {
    data: recurring,
    dataUpdatedAt,
    isError,
    isFetching,
    isPending,
    refetch,
  } = useQuery(recurringQueryOptions());

  const { chosen, filter, isActive, sort } = useRecurringFilter();

  const isEmpty = recurring?.items.length === 0;

  useEffect(() => forgetRecurringFilter, []);

  const refresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: recurring && !isEmpty ? renderFilterMenu : undefined,
          title: m.nav_budget_recurring(),
        }}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refresh();
            }}
            refreshing={isRefreshing}
            tintColor={colors.mutedForeground}
          />
        }
        style={{ backgroundColor: colors.nativeGround }}
      >
        <OfflineBanner loadedAt={dataUpdatedAt} />
        {isPending ? <RecurringSkeleton /> : null}
        {isError && !recurring ? (
          <ListMessage
            action={{
              label: m.query_error_retry(),
              loading: isFetching,
              onPress: () => {
                void refetch();
              },
            }}
            icon="circle-alert"
            title={m.budget_recurring_unavailable()}
          />
        ) : null}
        {isEmpty ? (
          <EmptyState
            text={m.budget_recurring_empty_body()}
            title={m.budget_recurring_empty_title()}
          />
        ) : null}
        {recurring && !isEmpty ? (
          <>
            <FilterChips chosen={chosen} />
            <RecurringOverview
              filter={filter}
              isFiltered={isActive}
              recurring={recurring}
              sort={sort}
            />
          </>
        ) : null}
      </ScrollView>
    </>
  );
};
