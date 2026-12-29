import type { BudgetMonth } from "@freenary/domain/budget-month";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  appearanceColor,
  categoryLabel,
  useCategoryColor,
} from "@/entities/category";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { Button, Card, Stat, Text } from "@/shared/ui";
import { SankeyChart } from "@/shared/ui/charts";

import {
  flowCategoryOf,
  FOLDED_INCOME_ID,
  FOLDED_SPENDING_ID,
  moneyFlowOf,
  monthFlowOf,
  NOT_SPENT_ID,
} from "../lib/money-flow";
import { openCategory } from "../model/open-category";
import type { MonthOverview } from "../model/use-month-overview";

const styles = StyleSheet.create({
  fold: { alignSelf: "flex-start", marginTop: 12 },
  headline: { marginBottom: 14 },
  section: { gap: 16 },
  stat: { flex: 1 },
  stats: { flexDirection: "row", gap: 12 },
});

const NOTHING_UNFOLDED: ReadonlySet<string> = new Set();

const FlowChart = ({
  month,
  sankey,
}: {
  month: BudgetMonth;
  sankey: MonthOverview["sankey"];
}) => {
  const colors = useColors();
  const colorOf = useCategoryColor();
  const [unfolded, setUnfolded] = useState(NOTHING_UNFOLDED);
  const flow = moneyFlowOf(
    monthFlowOf(sankey),
    {
      chartColor: (color) =>
        appearanceColor({ color, icon: "DotsThreeIcon" }, colors),
      colorOf,
      labelOf: categoryLabel,
      notSpentLabel: m.mobile_budget_not_spent(),
      otherIncomeLabel: m.category_other_income(),
      otherSpendingLabel: m.mobile_budget_other_spending(),
    },
    unfolded
  );

  const handleNodePress = (nodeId: string) => {
    const category = flowCategoryOf(nodeId);

    if (nodeId === FOLDED_SPENDING_ID || nodeId === FOLDED_INCOME_ID) {
      setUnfolded(new Set([...unfolded, nodeId]));
    } else if (category) {
      openCategory(category, month);
    } else {
      showTransactions({
        direction: nodeId === NOT_SPENT_ID ? null : "incoming",
        month,
      });
    }
  };

  return (
    <>
      <SankeyChart
        accessibilityLabel={m.mobile_budget_flow_chart()}
        flow={flow}
        formatValue={(value) => formatCurrency(value, sankey.currency)}
        onNodePress={handleNodePress}
      />
      {unfolded.size > 0 ? (
        <Button
          label={m.budget_cash_flow_fold()}
          onPress={() => setUnfolded(NOTHING_UNFOLDED)}
          size="compact"
          style={styles.fold}
          variant="secondary"
        />
      ) : null}
    </>
  );
};

export const MoneyFlow = ({
  month,
  overview: { sankey },
}: {
  month: BudgetMonth;
  overview: MonthOverview;
}) => {
  const { currency, groups, incomeNodes, totalExpenses, totalIncome } = sankey;
  const net = totalIncome - totalExpenses;
  const isEmpty = incomeNodes.length === 0 && groups.length === 0;

  return (
    <View style={styles.section}>
      <Card title={m.budget_cash_flow_title()}>
        {isEmpty ? (
          <Text size="small" tone="muted">
            {m.budget_cash_flow_empty()}
          </Text>
        ) : (
          <>
            <View style={styles.headline}>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                size="title"
                tabular
                weight="semibold"
              >
                {formatCurrency(Math.abs(net), currency)}
              </Text>
              <Text size="small" tone="muted">
                {net >= 0
                  ? m.mobile_budget_not_spent_yet()
                  : m.mobile_budget_overspent()}
              </Text>
            </View>
            <FlowChart month={month} sankey={sankey} />
          </>
        )}
      </Card>
      <View style={styles.stats}>
        <Stat
          label={m.budget_summary_income_total()}
          style={styles.stat}
          value={formatCurrency(totalIncome, currency)}
        />
        <Stat
          label={m.budget_summary_expenses_total()}
          style={styles.stat}
          value={formatCurrency(totalExpenses, currency)}
        />
      </View>
    </View>
  );
};
