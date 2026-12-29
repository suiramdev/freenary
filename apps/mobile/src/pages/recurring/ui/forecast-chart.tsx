import type { ForecastPoint } from "@freenary/app-model/recurring";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { LineChart } from "@/shared/ui/charts";
import { WidgetHeadline, WidgetNote } from "@/widgets/dashboard";

import { biggestPaymentDay, forecastSteps } from "../model/forecast-line";

const CLEAR_OF_TODAY = 0.35;

const shortDay = (date: Temporal.PlainDate): string =>
  date.toLocaleString(getLocale(), { day: "numeric", month: "short" });

const longDay = (date: Temporal.PlainDate): string =>
  date.toLocaleString(getLocale(), { day: "numeric", month: "long" });

const axisLabels = (points: readonly ForecastPoint[]) => {
  const biggest = biggestPaymentDay(points);

  return points.flatMap(({ date, labels }, x) => {
    if (x === 0) {
      return [{ label: m.budget_recurring_forecast_today(), x }];
    }

    if (x === points.length - 1) {
      return [{ label: shortDay(date), x }];
    }

    return x === biggest && x >= points.length * CLEAR_OF_TODAY && labels[0]
      ? [{ label: `${labels[0]}, ${shortDay(date)}`, x }]
      : [];
  });
};

const heldTitle = ({ date, labels }: ForecastPoint): string =>
  [shortDay(date), ...labels].join(" · ");

export const ForecastChart = ({
  currency,
  insight,
  points,
}: {
  currency: string;
  insight: string | null;
  points: readonly ForecastPoint[];
}) => {
  const colors = useColors();
  const last = points.at(-1);

  if (!last) {
    return <WidgetNote>{m.budget_recurring_forecast_empty()}</WidgetNote>;
  }

  const overdrawn = points.find(({ balanceMinor }) => balanceMinor < 0);

  return (
    <>
      <WidgetHeadline
        note={m.mobile_recurring_forecast_left({ date: longDay(last.date) })}
        value={formatCurrency(last.balanceMinor, currency)}
      />
      <LineChart
        accessibilityLabel={m.budget_recurring_forecast_chart_label()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        formatX={(x) => {
          const point = points[x];

          return point ? heldTitle(point) : "";
        }}
        series={[
          {
            color: colors.brandPink,
            id: "balance",
            isArea: true,
            label: m.budget_recurring_forecast_balance(),
            points: forecastSteps(points),
          },
        ]}
        xLabels={axisLabels(points)}
      />
      {overdrawn ? (
        <WidgetNote>
          {m.mobile_recurring_forecast_overdrawn({
            date: longDay(overdrawn.date),
          })}
        </WidgetNote>
      ) : null}
      {insight ? <WidgetNote>{insight}</WidgetNote> : null}
    </>
  );
};
