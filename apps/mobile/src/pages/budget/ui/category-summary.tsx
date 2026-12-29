import type { BudgetMonth } from "@freenary/domain/budget-month";
import type { SpendingCategory } from "@freenary/domain/taxonomy";
import { StyleSheet, View } from "react-native";

import { useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Money, ProgressBar, Text } from "@/shared/ui";

import { monthNameOf } from "../lib/budget-months";
import type { MonthOverview } from "../model/use-month-overview";

const PERCENT = 100;

const styles = StyleSheet.create({
  bar: { marginTop: 14 },
  summary: { paddingBottom: 22, paddingHorizontal: 4 },
});

const summaryText = (
  { actual, planned }: { actual: number; planned: number },
  currency: string,
  month: string
): string => {
  if (planned <= 0) {
    return m.mobile_budget_category_unplanned({ month });
  }

  const gap = formatCurrency(Math.abs(planned - actual), currency);
  const plannedText = formatCurrency(planned, currency);

  return actual > planned
    ? m.mobile_budget_category_over({ month, over: gap, planned: plannedText })
    : m.mobile_budget_category_left({ left: gap, month, planned: plannedText });
};

export const CategorySummary = ({
  category,
  month,
  overview: {
    budgetVsActual: { categories, currency },
  },
}: {
  category: SpendingCategory;
  month: BudgetMonth;
  overview: MonthOverview;
}) => {
  const colorOf = useCategoryColor();
  const line = categories.find((entry) => entry.category === category) ?? {
    actual: 0,
    planned: 0,
  };

  const { actual, planned } = line;
  const isOver = planned > 0 && actual > planned;
  const filled = isOver ? planned / actual : actual / planned;

  return (
    <View style={styles.summary}>
      <Money amountMinor={actual} currency={currency} />
      <Text size="callout" tabular tone="muted">
        {summaryText(line, currency, monthNameOf(month, getLocale()))}
      </Text>
      {planned > 0 ? (
        <View style={styles.bar}>
          <ProgressBar
            color={colorOf(category)}
            isOver={isOver}
            percent={filled * PERCENT}
          />
        </View>
      ) : null}
    </View>
  );
};
