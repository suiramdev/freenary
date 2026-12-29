import type { BudgetTotals } from "@freenary/app-model/home-hero";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Money, ProgressBar, Text } from "@/shared/ui";
import type { TextTone } from "@/shared/ui";

import type { MonthOverview } from "../model/use-month-overview";

const PERCENT = 100;

const styles = StyleSheet.create({
  bar: { marginTop: 14 },
  figure: { flex: 1 },
  figures: { flexDirection: "row", gap: 12, marginTop: 18 },
  summary: { paddingHorizontal: 4 },
});

const Figure = ({
  label,
  tone,
  value,
}: {
  label: string;
  tone?: TextTone;
  value: string;
}) => (
  <View accessible style={styles.figure}>
    <Text size="footnote" tone="muted">
      {label}
    </Text>
    <Text
      adjustsFontSizeToFit
      numberOfLines={1}
      tabular
      tone={tone}
      weight="semibold"
    >
      {value}
    </Text>
  </View>
);

export const BudgetSummary = ({
  overview: {
    sankey: { currency, totalExpenses, totalIncome },
  },
  totals: { plannedMinor, spentMinor },
}: {
  overview: MonthOverview;
  totals: BudgetTotals;
}) => {
  const isOver = spentMinor > plannedMinor;
  const net = totalIncome - totalExpenses;
  const planned = formatCurrency(plannedMinor, currency);
  const gap = formatCurrency(Math.abs(plannedMinor - spentMinor), currency);
  const filled = isOver ? plannedMinor / spentMinor : spentMinor / plannedMinor;

  return (
    <View style={styles.summary}>
      <Money amountMinor={spentMinor} currency={currency} />
      <Text size="callout" tabular tone="muted">
        {isOver
          ? m.mobile_budget_spent_over({ over: gap, planned })
          : m.mobile_budget_spent_left({ left: gap, planned })}
      </Text>
      <View style={styles.bar}>
        <ProgressBar isOver={isOver} percent={filled * PERCENT} />
      </View>
      <View style={styles.figures}>
        <Figure
          label={m.budget_summary_income_total()}
          value={formatCurrency(totalIncome, currency)}
        />
        <Figure
          label={m.budget_summary_expenses_total()}
          value={formatCurrency(totalExpenses, currency)}
        />
        <Figure
          label={m.budget_summary_net_total()}
          tone={net >= 0 ? "success" : "destructive"}
          value={formatCurrency(net, currency)}
        />
      </View>
    </View>
  );
};
