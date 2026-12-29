import { StyleSheet, View } from "react-native";

import { formatCurrency } from "@/shared/lib/format-currency";
import { Text } from "@/shared/ui";

export interface DayTotal {
  currency: string;
  total: number;
}

const TOTALS_SEPARATOR = " · ";

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingBottom: 7,
    paddingHorizontal: 16,
  },
  label: { flexShrink: 1 },
  total: { textAlign: "right" },
});

export const TransactionDayHeader = ({
  label,
  totals,
}: {
  label: string;
  totals: readonly DayTotal[];
}) => (
  <View accessibilityRole="header" accessible style={styles.header}>
    <Text size="footnote" style={styles.label} tone="muted" weight="medium">
      {label}
    </Text>
    <Text size="footnote" style={styles.total} tabular tone="muted">
      {totals
        .map(({ currency, total }) =>
          formatCurrency(total, currency).replace("-", "−")
        )
        .join(TOTALS_SEPARATOR)}
    </Text>
  </View>
);
