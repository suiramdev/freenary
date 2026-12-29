import type { BalanceHistory } from "@freenary/app-model/dashboard-outputs";
import { useState } from "react";
import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { LineChart } from "@/shared/ui/charts";

import { useBalanceHistory } from "../model/queries";
import { RangeMenu } from "./range-menu";
import { UnconvertedNote } from "./unconverted-note";
import {
  WidgetBody,
  WidgetCard,
  WidgetHeadline,
  WidgetNote,
} from "./widget-card";

const RANGES = [6, 12] as const;
const LOADING_HEIGHT = 250;

const BalanceChart = ({
  currency,
  months,
  points,
  unconvertedCurrencies,
}: {
  currency: string;
  months: number;
  points: NonNullable<BalanceHistory["points"]>;
  unconvertedCurrencies: readonly string[];
}) => {
  const colors = useColors();
  const locale = getLocale();
  const days = points.map(({ date }) => Temporal.PlainDate.from(date));
  const lastMinor = points.at(-1)?.balanceMinor ?? 0;
  const change = lastMinor - (points[0]?.balanceMinor ?? 0);
  const amount = formatCurrency(Math.abs(change), currency);

  return (
    <>
      <WidgetHeadline
        note={
          change >= 0
            ? m.widget_net_worth_up({ amount, count: months })
            : m.widget_net_worth_down({ amount, count: months })
        }
        value={formatCurrency(lastMinor, currency)}
      />
      <LineChart
        accessibilityLabel={m.widget_net_worth_chart_label()}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(minor, currency)}
        formatX={(index) =>
          days[index]?.toLocaleString(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
          }) ?? ""
        }
        isZeroBased={false}
        series={[
          {
            color: colors.brandPink,
            hasDot: true,
            id: "net-worth",
            isArea: true,
            label: m.widget_net_worth_series(),
            points: points.map(({ balanceMinor }, x) => ({
              x,
              y: balanceMinor,
            })),
          },
        ]}
        xLabels={days.map((day, x) => ({
          label: day.toLocaleString(locale, { month: "short" }),
          x,
        }))}
      />
      <WidgetNote>{m.widget_net_worth_note()}</WidgetNote>
      <UnconvertedNote currencies={unconvertedCurrencies} />
    </>
  );
};

export const NetWorthWidget = ({
  months,
  title,
  today,
}: {
  months: number;
  title?: string;
  today: Temporal.PlainDate;
}) => {
  const [range, setRange] = useState(months);

  return (
    <WidgetCard
      title={title ?? m.home_net_worth_title()}
      trailing={
        <RangeMenu
          months={range}
          onChange={setRange}
          ranges={[...RANGES, months]}
        />
      }
    >
      <WidgetBody
        errorMessage={m.home_net_worth_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_net_worth_loading()}
        query={useBalanceHistory(today, range)}
      >
        {({ currency, points, unconvertedCurrencies }) =>
          points === null ? (
            <WidgetNote>{m.home_net_worth_empty()}</WidgetNote>
          ) : (
            <BalanceChart
              currency={currency}
              months={range}
              points={points}
              unconvertedCurrencies={unconvertedCurrencies}
            />
          )
        }
      </WidgetBody>
    </WidgetCard>
  );
};
