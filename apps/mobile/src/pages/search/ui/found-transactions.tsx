import { bankDayOf } from "@freenary/app-model/calendar-day";
import { StyleSheet, View } from "react-native";

import { categoryLabel } from "@/entities/category";
import { TransactionRow } from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { Banner, RowGroup, Skeleton, Text } from "@/shared/ui";

import { useFoundTransactions } from "../model/use-found-transactions";
import { SearchRow } from "./search-row";
import { SectionTitle } from "./section-title";

const TEXT_INSET = 68;
const LOADING_HEIGHT = 128;

const styles = StyleSheet.create({
  loading: { paddingTop: 20 },
  none: { paddingHorizontal: 16, paddingTop: 10 },
});

const metaOf = ({ category, date }: Transaction): string => {
  const day = bankDayOf(date);

  return m.mobile_home_transaction_meta({
    category: categoryLabel(category),
    day: day.toLocaleString(getLocale(), {
      day: "numeric",
      month: "short",
      weekday: "short",
    }),
  });
};

export const FoundTransactions = ({
  hasOtherResults,
  onOpen,
  onSeeAll,
  typed,
}: {
  hasOtherResults: boolean;
  onOpen: (transactionId: string) => void;
  onSeeAll: () => void;
  typed: string;
}) => {
  const {
    data: found,
    isError,
    isFetching,
    refetch,
  } = useFoundTransactions(typed);

  if (isError && !found) {
    return (
      <View style={styles.loading}>
        <Banner
          action={{
            label: m.query_error_retry(),
            loading: isFetching,
            onPress: () => {
              void refetch();
            },
          }}
          title={m.mobile_search_transactions_error()}
          tone="error"
        />
      </View>
    );
  }

  if (!found) {
    return (
      <View
        accessibilityLabel={m.mobile_search_transactions_loading()}
        accessibilityState={{ busy: true }}
        accessible
        style={styles.loading}
      >
        <Skeleton height={LOADING_HEIGHT} radius={22} />
      </View>
    );
  }

  if (found.transactions.length === 0) {
    return hasOtherResults ? null : (
      <Text size="footnote" style={styles.none} tone="muted">
        {m.mobile_search_no_results()}
      </Text>
    );
  }

  return (
    <>
      <SectionTitle>{m.command_menu_group_transactions()}</SectionTitle>
      <RowGroup separatorInset={TEXT_INSET}>
        {found.transactions.map((transaction) => (
          <TransactionRow
            key={transaction.id}
            meta={metaOf(transaction)}
            onPress={() => onOpen(transaction.id)}
            transaction={transaction}
          />
        ))}
        <SearchRow
          entry={{
            id: "all-transactions",
            label: m.command_menu_all_transactions({ search: typed }),
            onOpen: onSeeAll,
          }}
        />
      </RowGroup>
    </>
  );
};
