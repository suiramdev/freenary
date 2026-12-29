import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RowGroup, Skeleton } from "@/shared/ui";

const GROUPS = [
  ["a", "b"],
  ["c", "d", "e"],
  ["f", "g"],
] as const;

const styles = StyleSheet.create({
  group: { gap: 9 },
  groups: { gap: 20 },
  names: { flex: 1, gap: 7 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
  },
});

export const TransactionsSkeleton = () => (
  <View
    accessibilityLabel={m.budget_transactions_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.groups}
  >
    {GROUPS.map((rows) => (
      <View key={rows[0]} style={styles.group}>
        <Skeleton height={14} style={{ marginLeft: 16 }} width={120} />
        <RowGroup separatorInset={68}>
          {rows.map((row) => (
            <View key={row} style={styles.row}>
              <Skeleton height={40} radius={20} width={40} />
              <View style={styles.names}>
                <Skeleton height={15} width="60%" />
                <Skeleton height={12} width="40%" />
              </View>
              <Skeleton height={15} width={64} />
            </View>
          ))}
        </RowGroup>
      </View>
    ))}
  </View>
);
