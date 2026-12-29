import type { UseQueryResult } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";

import type { Transaction } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { ListMessage, Skeleton } from "@/shared/ui";

const styles = StyleSheet.create({
  figure: { alignItems: "center", gap: 12, paddingVertical: 12 },
  skeleton: { gap: 22, padding: 16 },
});

export const TransactionSkeleton = () => (
  <View
    accessibilityLabel={m.budget_transactions_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.skeleton}
  >
    <View style={styles.figure}>
      <Skeleton height={64} radius={32} width={64} />
      <Skeleton height={32} width={140} />
    </View>
    <Skeleton height={208} radius={22} />
    <Skeleton height={104} radius={22} />
  </View>
);

export const TransactionProblem = ({
  query: { isError, isFetching, refetch },
}: {
  query: Pick<
    UseQueryResult<Transaction | null>,
    "isError" | "isFetching" | "refetch"
  >;
}) =>
  isError ? (
    <ListMessage
      action={{
        label: m.query_error_retry(),
        loading: isFetching,
        onPress: () => {
          void refetch();
        },
      }}
      icon="circle-alert"
      title={m.mobile_transaction_load_error()}
    />
  ) : (
    <ListMessage
      icon="receipt"
      text={m.mobile_transaction_missing_text()}
      title={m.mobile_transaction_missing_title()}
    />
  );
