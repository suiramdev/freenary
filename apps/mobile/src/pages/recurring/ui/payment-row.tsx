import { Pressable, StyleSheet, View } from "react-native";

import { CategoryIcon } from "@/entities/category";
import { showTransactions } from "@/features/transaction-filter";
import { Text } from "@/shared/ui";

export const PAYMENT_INSET = 68;

const styles = StyleSheet.create({
  amounts: { alignItems: "flex-end", maxWidth: "50%" },
  names: { flex: 1, gap: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
});

export const PaymentRow = ({
  amount,
  category,
  company,
  meta,
  note,
  title,
}: {
  amount: string;
  category: string;
  company: string;
  meta: string;
  note?: string;
  title: string;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={() =>
      showTransactions({
        filters: [{ field: "company", operator: "is", values: [company] }],
      })
    }
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <CategoryIcon category={category} />
    <View style={styles.names}>
      <Text weight="medium">{title}</Text>
      <Text size="footnote" tone="muted">
        {meta}
      </Text>
    </View>
    <View style={styles.amounts}>
      <Text style={{ textAlign: "right" }} tabular weight="medium">
        {amount}
      </Text>
      {note ? (
        <Text
          size="footnote"
          style={{ textAlign: "right" }}
          tabular
          tone="muted"
        >
          {note}
        </Text>
      ) : null}
    </View>
  </Pressable>
);
