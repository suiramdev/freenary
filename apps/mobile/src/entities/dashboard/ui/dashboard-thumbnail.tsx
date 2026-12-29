import type { DashboardWidgetType } from "@freenary/domain/dashboard-widgets";
import { StyleSheet, View } from "react-native";

import { useColors, withAlpha } from "@/shared/theme";

import { widgetRows } from "../model/widget-rows";

const ROWS_SHOWN = 3;
const BLOCK_ALPHA = 0.34;

const ROW_WEIGHTS = {
  accounts: 22,
  budgets: 26,
  income_vs_spending: 30,
  net_worth: 30,
  spending_by_week: 30,
  stat: 14,
  top_categories: 24,
  transactions: 22,
  upcoming_bills: 20,
} satisfies Record<DashboardWidgetType, number>;

const styles = StyleSheet.create({
  block: { borderRadius: 4, flex: 1 },
  map: { borderRadius: 14, gap: 5, height: 88, padding: 8 },
  row: { flexDirection: "row", gap: 5 },
});

export const DashboardThumbnail = ({
  widgetTypes,
}: {
  widgetTypes: readonly DashboardWidgetType[];
}) => {
  const colors = useColors();
  const rows = widgetRows(widgetTypes.map((type) => ({ type }))).slice(
    0,
    ROWS_SHOWN
  );

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.map, { backgroundColor: colors.nativeGround }]}
    >
      {rows.map((row, rowIndex) => (
        <View
          key={rowIndex}
          style={[styles.row, { flex: ROW_WEIGHTS[row[0]?.type ?? "stat"] }]}
        >
          {row.map((_, index) => (
            <View
              key={index}
              style={[
                styles.block,
                { backgroundColor: withAlpha(colors.brandPink, BLOCK_ALPHA) },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
};
