import type { BudgetLine } from "@freenary/app-model/dashboard-finance";
import { Pressable, StyleSheet, View } from "react-native";

import {
  CategoryIcon,
  categoryLabel,
  useCategoryColor,
} from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { ProgressBar, RowGroup, Text } from "@/shared/ui";

const ICON_INSET = 68;
const PERCENT = 100;

const styles = StyleSheet.create({
  content: { flex: 1, gap: 6 },
  foot: {
    alignItems: "baseline",
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  pressed: { opacity: 0.6 },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
});

const BudgetLineRow = ({
  currency,
  line: { actual, category, planned },
  onPress,
}: {
  currency: string;
  line: BudgetLine;
  onPress: () => void;
}) => {
  const colorOf = useCategoryColor();
  const isOver = actual > planned;
  const amount = formatCurrency(Math.abs(planned - actual), currency);
  const filled = isOver ? planned / actual : actual / planned;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CategoryIcon category={category} />
      <View style={styles.content}>
        <Text weight="medium">{categoryLabel(category)}</Text>
        <ProgressBar
          color={colorOf(category)}
          isOver={isOver}
          percent={filled * PERCENT}
        />
        <View style={styles.foot}>
          <Text size="footnote" tabular tone="muted">
            {m.mobile_budget_line_amounts({
              planned: formatCurrency(planned, currency),
              spent: formatCurrency(actual, currency),
            })}
          </Text>
          <Text
            size="small"
            tabular
            tone={isOver ? "destructive" : "default"}
            weight="medium"
          >
            {isOver
              ? m.home_budget_over({ amount })
              : m.home_budget_left({ amount })}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export const BudgetLines = ({
  currency,
  lines,
  onOpen,
}: {
  currency: string;
  lines: readonly BudgetLine[];
  onOpen: (category: string) => void;
}) => (
  <RowGroup separatorInset={ICON_INSET}>
    {lines.map((line) => (
      <BudgetLineRow
        currency={currency}
        key={line.category}
        line={line}
        onPress={() => onOpen(line.category)}
      />
    ))}
  </RowGroup>
);
