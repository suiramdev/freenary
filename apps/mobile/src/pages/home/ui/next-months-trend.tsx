import type { CashFlow } from "@freenary/app-model/dashboard-finance";
import type {
  BalanceHistory,
  Overview,
} from "@freenary/app-model/dashboard-outputs";
import {
  investedMinorOf,
  PROJECTION_MONTHS,
  projectNetWorth,
} from "@freenary/app-model/net-worth-projection";
import { StyleSheet } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors, withAlpha } from "@/shared/theme";
import { Text } from "@/shared/ui";
import { ChartLegend, LineChart } from "@/shared/ui/charts";
import {
  useBalanceHistory,
  useMonthlyCashFlow,
  useOverview,
  WidgetBody,
  WidgetHeadline,
  WidgetNote,
} from "@/widgets/dashboard";

const LOADING_HEIGHT = 280;
const BAND_SWATCH = 0.3;

const styles = StyleSheet.create({ math: { marginTop: 10 } });

const NetWorthChart = ({
  cashFlow,
  overview,
  points,
  today,
}: {
  cashFlow: CashFlow;
  overview: Overview;
  points: BalanceHistory["points"];
  today: Temporal.PlainDate;
}) => {
  const colors = useColors();
  const { accounts, currency, netWorth } = overview;
  const { netWorthMinor } = netWorth;

  if (points === null || netWorthMinor === null) {
    return <WidgetNote>{m.home_net_worth_empty()}</WidgetNote>;
  }

  const investedMinor = investedMinorOf(accounts);
  const { monthlySavingMinor, projectedMinor, rows, todayIndex } =
    projectNetWorth({
      history: points,
      investedMinor,
      monthlyNet: cashFlow.periods
        .slice(0, -1)
        .map(({ incoming, outgoing }) => incoming - outgoing),
      netWorthMinor,
      today,
    });

  const color = colors.category.purple;
  const hasInvestments = investedMinor > 0;

  return (
    <>
      <WidgetHeadline
        note={m.home_trends_net_worth_in({
          month: today
            .add({ months: PROJECTION_MONTHS })
            .toLocaleString(getLocale(), { month: "long" }),
        })}
        value={`≈ ${formatCurrency(projectedMinor, currency)}`}
      />
      <LineChart
        accessibilityLabel={m.home_trends_next_chart_label()}
        band={
          hasInvestments
            ? {
                color,
                points: rows
                  .map(({ lowerMinor, upperMinor }, x) => ({
                    lower: lowerMinor,
                    upper: upperMinor,
                    x,
                  }))
                  .slice(todayIndex),
              }
            : undefined
        }
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        formatX={(index) =>
          rows[index]?.date.toLocaleString(getLocale(), {
            day: "numeric",
            month: "long",
            year: "numeric",
          }) ?? ""
        }
        isZeroBased={false}
        series={[
          {
            color,
            hasDot: true,
            id: "net-worth",
            label: m.home_trends_actual(),
            points: rows.map(({ valueMinor }, x) => ({ x, y: valueMinor })),
            projectedFrom: todayIndex,
          },
        ]}
        xLabels={rows.map(({ date }, x) => ({
          label:
            x === todayIndex
              ? m.home_trends_today()
              : date.toLocaleString(getLocale(), { month: "short" }),
          x,
        }))}
      />
      <Text size="small" style={styles.math} tabular>
        {m.home_trends_math({
          months: PROJECTION_MONTHS,
          saving: formatCurrency(monthlySavingMinor, currency),
          today: formatCurrency(netWorthMinor, currency),
        })}
      </Text>
      <ChartLegend
        entries={[
          { color, id: "net-worth", label: m.home_trends_actual() },
          ...(hasInvestments
            ? [
                {
                  color: withAlpha(color, BAND_SWATCH),
                  id: "band",
                  label: m.home_trends_band(),
                },
              ]
            : []),
        ]}
      />
    </>
  );
};

export const NextMonthsTrend = ({ today }: { today: Temporal.PlainDate }) => {
  const state = {
    errorMessage: m.home_net_worth_error(),
    loadingHeight: LOADING_HEIGHT,
    loadingLabel: m.home_trends_loading(),
  };

  const cashFlowQuery = useMonthlyCashFlow(today, PROJECTION_MONTHS);
  const historyQuery = useBalanceHistory(today, PROJECTION_MONTHS);
  const overviewQuery = useOverview();

  return (
    <WidgetBody {...state} query={overviewQuery}>
      {(overview) => (
        <WidgetBody {...state} query={historyQuery}>
          {({ points }) => (
            <WidgetBody {...state} query={cashFlowQuery}>
              {(cashFlow) => (
                <NetWorthChart
                  cashFlow={cashFlow}
                  overview={overview}
                  points={points}
                  today={today}
                />
              )}
            </WidgetBody>
          )}
        </WidgetBody>
      )}
    </WidgetBody>
  );
};
