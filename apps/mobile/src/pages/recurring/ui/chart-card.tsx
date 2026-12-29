import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Card, Segmented } from "@/shared/ui";

export type RecurringView = "cost" | "forecast" | "trend";

const styles = StyleSheet.create({ switch: { marginBottom: 12 } });

const TITLES = {
  cost: m.budget_recurring_scatter_title,
  forecast: m.budget_recurring_forecast_title,
  trend: m.budget_recurring_trend_title,
} satisfies Record<RecurringView, () => string>;

export const ChartCard = ({
  children,
  onChange,
  view,
}: {
  children: ReactNode;
  onChange: (view: RecurringView) => void;
  view: RecurringView;
}) => (
  <Card title={TITLES[view]()}>
    <View style={styles.switch}>
      <Segmented
        label={m.budget_recurring_view_switch_label()}
        onChange={onChange}
        segments={[
          { label: m.budget_recurring_view_trend(), value: "trend" },
          { label: m.budget_recurring_view_forecast(), value: "forecast" },
          { label: m.mobile_recurring_view_cost(), value: "cost" },
        ]}
        value={view}
      />
    </View>
    {children}
  </Card>
);
