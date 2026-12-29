import type { DashboardWidget as WidgetSpec } from "@freenary/domain/dashboard-widgets";
import { Match } from "effect";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { widgetRows } from "@/entities/dashboard";

import { AccountsWidget } from "./accounts-widget";
import { BudgetsWidget } from "./budgets-widget";
import { IncomeVsSpendingWidget } from "./income-vs-spending-widget";
import { NetWorthWidget } from "./net-worth-widget";
import { SpendingByWeekWidget } from "./spending-by-week-widget";
import { StatWidget } from "./stat-widget";
import { TopCategoriesWidget } from "./top-categories-widget";
import { TransactionsWidget } from "./transactions-widget";
import { UpcomingBillsWidget } from "./upcoming-bills-widget";

const styles = StyleSheet.create({
  cell: { flex: 1 },
  grid: { gap: 16 },
  row: { flexDirection: "row", gap: 12 },
});

export const DashboardWidget = ({
  onAsk,
  today,
  widget,
}: {
  onAsk?: (question: string) => void;
  today: Temporal.PlainDate;
  widget: WidgetSpec;
}): ReactNode =>
  Match.value(widget).pipe(
    Match.discriminatorsExhaustive("type")({
      accounts: ({ title }) => <AccountsWidget title={title} />,
      budgets: ({ title }) => <BudgetsWidget title={title} today={today} />,
      income_vs_spending: ({ months, title }) => (
        <IncomeVsSpendingWidget
          key={months}
          months={months}
          title={title}
          today={today}
        />
      ),
      net_worth: ({ months, title }) => (
        <NetWorthWidget
          key={months}
          months={months}
          title={title}
          today={today}
        />
      ),
      spending_by_week: ({ title, weeks }) => (
        <SpendingByWeekWidget title={title} today={today} weeks={weeks} />
      ),
      stat: ({ metric, title }) => (
        <StatWidget metric={metric} title={title} today={today} />
      ),
      top_categories: ({ count, title }) => (
        <TopCategoriesWidget
          count={count}
          onAsk={onAsk}
          title={title}
          today={today}
        />
      ),
      transactions: ({ categories, count, months, search, title }) => (
        <TransactionsWidget
          categories={categories}
          count={count}
          months={months}
          search={search}
          title={title}
          today={today}
        />
      ),
      upcoming_bills: ({ days, title }) => (
        <UpcomingBillsWidget days={days} title={title} today={today} />
      ),
    })
  );

export const DashboardWidgets = ({
  onAsk,
  today,
  widgets,
}: {
  onAsk?: (question: string) => void;
  today: Temporal.PlainDate;
  widgets: readonly WidgetSpec[];
}) => (
  <View style={styles.grid}>
    {widgetRows(widgets).map((row, rowIndex) => (
      <View
        key={`${rowIndex}-${row.map(({ type }) => type).join("-")}`}
        style={styles.row}
      >
        {row.map((widget, index) => (
          <View key={index} style={styles.cell}>
            <DashboardWidget onAsk={onAsk} today={today} widget={widget} />
          </View>
        ))}
      </View>
    ))}
  </View>
);
