import { numberFormat } from "@freenary/domain/number-format";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { ProgressBar, Text } from "@/shared/ui";

import type { SavingsGoal } from "../api/savings-goal-queries";
import { goalPercent, goalStatusText } from "../model/goal-status";

const WHOLE_PERCENT: Intl.NumberFormatOptions = {
  maximumFractionDigits: 0,
  style: "percent",
};

const styles = StyleSheet.create({
  bar: { marginVertical: 8 },
  line: {
    alignItems: "baseline",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  name: { flexShrink: 1 },
});

export const GoalRow = ({
  currency,
  goal,
}: {
  currency: string;
  goal: SavingsGoal;
}) => {
  const percent = goalPercent(goal);

  return (
    <View accessible>
      <View style={styles.line}>
        <Text style={styles.name} weight="medium">
          {goal.name}
        </Text>
        <Text tabular weight="semibold">
          {numberFormat(getLocale(), WHOLE_PERCENT).format(percent / 100)}
        </Text>
      </View>
      <View style={styles.bar}>
        <ProgressBar percent={percent} />
      </View>
      <Text size="small" tabular tone="muted">
        {m.goals_saved_of_target({
          saved: formatCurrency(Math.max(0, goal.savedMinor), currency),
          target: formatCurrency(goal.targetMinor, currency),
        })}
      </Text>
      <Text
        size="small"
        tabular
        tone={goal.followsNothing || goal.overdue ? "warning" : "muted"}
      >
        {goalStatusText(goal, currency)}
      </Text>
    </View>
  );
};
