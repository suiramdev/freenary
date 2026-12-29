import type { CategoryAmount } from "@freenary/app-model/spending-breakdown";
import { numberFormat } from "@freenary/domain/number-format";
import { Pressable, StyleSheet, View } from "react-native";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { Card, ProgressBar, Text } from "@/shared/ui";
import { ChartLegend, ShareBar } from "@/shared/ui/charts";

import type { MonthOverview } from "../model/use-month-overview";

const PERCENT = 100;

const styles = StyleSheet.create({
  amounts: { alignItems: "baseline", flexDirection: "row", gap: 8 },
  line: {
    alignItems: "baseline",
    columnGap: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  name: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  row: { gap: 6, paddingVertical: 7 },
  section: { gap: 16 },
});

const CategoryShareRow = ({
  category: { amount, category },
  currency,
  onPress,
  share,
}: {
  category: CategoryAmount;
  currency: string;
  onPress: () => void;
  share: number;
}) => {
  const colorOf = useCategoryColor();
  const percent = numberFormat(getLocale(), {
    maximumFractionDigits: 0,
    style: "percent",
  });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.line}>
        <Text style={styles.name}>{categoryLabel(category)}</Text>
        <View style={styles.amounts}>
          <Text size="footnote" tabular tone="muted">
            {percent.format(share)}
          </Text>
          <Text tabular weight="medium">
            {formatCurrency(amount, currency)}
          </Text>
        </View>
      </View>
      <ProgressBar color={colorOf(category)} percent={share * PERCENT} />
    </Pressable>
  );
};

const FixedAndVariable = ({
  split: { currency, fixed, variable },
}: {
  split: MonthOverview["fixedVsVariable"];
}) => {
  const colors = useColors();
  const formatValue = (value: number) => formatCurrency(value, currency);
  const segments = [
    {
      color: colors.chartBlue,
      id: "fixed",
      label: m.budget_fixed_label(),
      value: fixed,
    },
    {
      color: colors.chartOrange,
      id: "variable",
      label: m.budget_variable_label(),
      value: variable,
    },
  ];

  return (
    <Card title={m.mobile_budget_fixed_variable()}>
      <ShareBar
        accessibilityLabel={m.budget_fixed_variable_chart_label()}
        formatValue={formatValue}
        segments={segments}
      />
      <ChartLegend
        entries={segments.map((segment) => ({
          ...segment,
          value: formatValue(segment.value),
        }))}
      />
    </Card>
  );
};

export const SpendingBreakdown = ({
  onOpen,
  overview: {
    fixedVsVariable,
    spendingBreakdown: { categories, currency },
  },
}: {
  onOpen: (category: string) => void;
  overview: MonthOverview;
}) => {
  const total = categories.reduce((sum, { amount }) => sum + amount, 0);

  if (total <= 0) {
    return (
      <Card title={m.mobile_budget_by_category()}>
        <Text size="small" tone="muted">
          {m.budget_breakdown_empty()}
        </Text>
      </Card>
    );
  }

  return (
    <View style={styles.section}>
      <Card title={m.mobile_budget_by_category()}>
        {categories.map((entry) => (
          <CategoryShareRow
            category={entry}
            currency={currency}
            key={entry.category}
            onPress={() => onOpen(entry.category)}
            share={entry.amount / total}
          />
        ))}
      </Card>
      <FixedAndVariable split={fixedVsVariable} />
    </View>
  );
};
