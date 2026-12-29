import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RowGroup, Skeleton } from "@/shared/ui";

const ICON_INSET = 68;
const ROWS = ["48%", "38%", "56%", "42%", "50%"] as const;

const styles = StyleSheet.create({
  names: { flex: 1, gap: 7 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
  },
  title: { marginBottom: 9, marginLeft: 16 },
});

export const TransactionsLoading = () => (
  <View accessibilityLabel={m.budget_transactions_loading()} accessible>
    <Skeleton height={14} style={styles.title} width={120} />
    <RowGroup separatorInset={ICON_INSET}>
      {ROWS.map((width) => (
        <View key={width} style={styles.row}>
          <Skeleton height={40} radius={20} width={40} />
          <View style={styles.names}>
            <Skeleton height={15} width={width} />
            <Skeleton height={12} width="34%" />
          </View>
          <Skeleton height={15} width={64} />
        </View>
      ))}
    </RowGroup>
  </View>
);
