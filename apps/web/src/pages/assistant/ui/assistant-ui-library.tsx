import { ASSISTANT_UI } from "@freenary/api/assistant/ui";
import { Bar } from "@freenary/ui/components/charts/bar";
import { BarChart } from "@freenary/ui/components/charts/bar-chart";
import { BarXAxis } from "@freenary/ui/components/charts/bar-x-axis";
import { Grid } from "@freenary/ui/components/charts/grid";
import { Line, LineChart } from "@freenary/ui/components/charts/line-chart";
import { PieChart } from "@freenary/ui/components/charts/pie-chart";
import type { PieData } from "@freenary/ui/components/charts/pie-context";
import { PieSlice } from "@freenary/ui/components/charts/pie-slice";
import {
  ChartTooltip,
  TooltipContent,
} from "@freenary/ui/components/charts/tooltip";
import type { TooltipRow } from "@freenary/ui/components/charts/tooltip";
import { XAxis } from "@freenary/ui/components/charts/x-axis";
import { YAxis } from "@freenary/ui/components/charts/y-axis";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import type { LibraryDefinition } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { CHART_COLOR_VARS } from "@/shared/lib/chart-colors";

interface Series {
  name: string;
  values: number[];
}

interface SeriesRow extends Record<string, unknown> {
  label: string;
  tooltipRows: TooltipRow[];
}

interface LineRow extends SeriesRow {
  date: Date;
}

interface Slice extends PieData {
  color: string;
  key: string;
}

const PALETTE = [
  CHART_COLOR_VARS.blue,
  CHART_COLOR_VARS.orange,
  CHART_COLOR_VARS.green,
  CHART_COLOR_VARS.purple,
  CHART_COLOR_VARS.pink,
  CHART_COLOR_VARS.red,
  CHART_COLOR_VARS.grey,
];

const ISO_CURRENCY_CODE = /^[A-Z]{3}$/u;

const CHART_HEIGHT_CLASS = "h-56 w-full";
const CHART_MARGIN = { bottom: 28, left: 56, right: 8, top: 8 };
const DONUT_SIZE = 160;
const DONUT_INNER_RADIUS = 40;
const LINE_EPOCH_YEAR = 2000;

const currencyOf = (code: string | undefined): string | undefined =>
  code !== undefined && ISO_CURRENCY_CODE.test(code) ? code : undefined;

const currencyStyle = (currency: string | undefined) =>
  currency === undefined ? {} : { currency, style: "currency" as const };

const MAX_CACHED_NUMBER_FORMATS = 32;
const numberFormatCache = new Map<string, Intl.NumberFormat>();

const getNumberFormat = (
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat => {
  const locale = getLocale();
  const key = JSON.stringify([locale, options]);
  const cached = numberFormatCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const formatter = new Intl.NumberFormat(locale, options);
  if (numberFormatCache.size >= MAX_CACHED_NUMBER_FORMATS) {
    numberFormatCache.clear();
  }
  numberFormatCache.set(key, formatter);
  return formatter;
};

const formatDecimalCurrency = (
  value: number,
  currency: string | undefined
): string => getNumberFormat(currencyStyle(currency)).format(value);

const compactCurrency = (value: number, currency: string | undefined): string =>
  getNumberFormat({
    ...currencyStyle(currency),
    maximumFractionDigits: 1,
    notation: "compact",
  }).format(value);

const seriesKey = (index: number): string => `s${index}`;
const seriesColor = (index: number): string =>
  PALETTE[index % PALETTE.length] ?? CHART_COLOR_VARS.grey;

const seriesTooltipRows = (
  series: Series[],
  index: number,
  currency: string | undefined
): TooltipRow[] =>
  series.flatMap((entry, seriesIndex) => {
    const value = entry.values[index];
    return value === undefined
      ? []
      : [
          {
            color: seriesColor(seriesIndex),
            label: entry.name,
            value: formatDecimalCurrency(value, currency),
          },
        ];
  });

const toRowsWithGaps = (
  series: Series[],
  currency: string | undefined
): SeriesRow[] =>
  series[0]?.values.map((_, index) => {
    const date = new Date(LINE_EPOCH_YEAR, 0, index + 1);
    const row = series.reduce<Record<string, unknown>>((accumulator, entry) => {
      accumulator[entry.name] = entry.values[index];
      return accumulator;
    }, {});
    return {
      ...row,
      label: date.toLocaleDateString(getLocale(), {
        day: "numeric",
        month: "short",
      }),
      tooltipRows: seriesTooltipRows(series, index, currency),
    };
  }) ?? [];

const nearestDefined = (
  values: readonly (number | undefined)[],
  from: number,
  direction: -1 | 1,
): number | undefined => {
  let index = from + direction;
  while (index >= 0 && index < values.length) {
    const value = values[index];
    if (value !== undefined) {
      return value;
    }
    index += direction;
  }
  return undefined;
};

const valueOrInterpolated = (
  values: readonly (number | undefined)[],
  index: number,
): number | undefined => {
  const value = values[index];
  if (value !== undefined) {
    return value;
  }
  const previous = nearestDefined(values, index, -1);
  const next = nearestDefined(values, index, 1);
  if (previous === undefined || next === undefined) {
    return value;
  }
  const previousIndex = values.lastIndexOf(previous, index);
  const nextIndex = values.indexOf(next, index);
  if (nextIndex === previousIndex) {
    return previous;
  }
  const ratio = (index - previousIndex) / (nextIndex - previousIndex);
  return previous + (next - previous) * ratio;
};

const toLineRows = (series: Series[], currency: string | undefined): LineRow[] =>
  series[0]?.values.map((_, index) => {
    const date = new Date(LINE_EPOCH_YEAR, 0, index + 1);
    const row = series.reduce<Record<string, unknown>>((accumulator, entry) => {
      const value = valueOrInterpolated(entry.values, index);
      if (value !== undefined) {
        accumulator[entry.name] = value;
      }
      return accumulator;
    }, {});
    return {
      ...row,
      date,
      label: date.toLocaleDateString(getLocale(), {
        day: "numeric",
        month: "short",
      }),
      tooltipRows: seriesTooltipRows(series, index, currency),
    };
  }) ?? [];

const seriesPointSchema = z.object({
  label: z.string(),
  value: z.number(),
});

function LineTooltip({ rows, currency }: { rows: SeriesRow[]; currency?: string }) {
  const [index, setIndex] = useState(0);
  const rowsAt = rows[index] ?? rows[rows.length - 1];
  const items = rowsAt === undefined ? [] : rowsAt.tooltipRows;
  const date = rowsAt === undefined ? "" : rowsAt.label;
  const total = items.reduce(
    (sum, row) => sum + Number.parseFloat(row.value.replace(/[^0-9.-]/g, "")),
    0
  );
  const currencyCode = currencyOf(currency);
  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-muted-foreground">{date}</span>
        <span className="font-semibold">
          {currencyCode === undefined ? m.assistant_total() : formatDecimalCurrency(total, currencyCode)}
        </span>
      </div>
      <ul className="space-y-1">
        {items.map((row) => (
          <li className="flex items-center justify-between gap-2" key={row.label}>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              {row.label}
            </span>
            <span className="font-medium">{row.value}</span>
          </li>
        ))}
      </ul>
      <input
        aria-label={m.assistant_chart_day_slider()}
        className="mt-2 w-full"
        max={Math.max(0, rows.length - 1)}
        min={0}
        onChange={(event) => setIndex(Number(event.target.value))}
        type="range"
        value={index}
      />
    </>
  );
}

function SeriesLegend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-3 pt-2">
      {series.map((entry, index) => (
        <li className="flex items-center gap-1.5 text-xs" key={entry.name}>
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ backgroundColor: seriesColor(index) }}
          />
          {entry.name}
        </li>
      ))}
    </ul>
  );
}

function DonutBody({ slices }: { slices: Slice[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <PieChart data={slices} height={DONUT_SIZE} innerRadius={DONUT_INNER_RADIUS} width={DONUT_SIZE}>
        {slices.map((slice) => (
          <PieSlice dataKey="value" fill={slice.color} key={slice.key} nameKey="label" />
        ))}
      </PieChart>
      <ul className="space-y-2">
        {slices.map((slice) => (
          <li className="flex items-center gap-2 text-sm" key={slice.key}>
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ backgroundColor: slice.color }}
            />
            <span>{slice.label}</span>
            <span className="text-muted-foreground">{slice.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
    </div>
  );
}

function AssistantBarChart({
  currency,
  labels,
  series,
}: {
  currency?: string;
  labels: string[];
  series: Series[];
}) {
  const rows = toRowsWithGaps(series, currency);
  const currencyCode = currencyOf(currency);
  return (
    <>
      <BarChart
        className={CHART_HEIGHT_CLASS}
        data={rows}
        margin={CHART_MARGIN}
        xAxis={<BarXAxis dataKey="label" tickFormatter={(value: string) => value} />}
        yAxis={<YAxis tickFormatter={(value: number) => compactCurrency(value, currencyCode)} width={48} />}
      >
        <Grid vertical={false} />
        <ChartTooltip content={<TooltipContent formatter={(value) => formatDecimalCurrency(value, currencyCode)} />} />
        {series.map((entry, index) => (
          <Bar
            dataKey={entry.name}
            fill={seriesColor(index)}
            key={entry.name}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
      <SeriesLegend series={series} />
    </>
  );
}

function AssistantLineChart({
  currency,
  labels,
  series,
}: {
  currency?: string;
  labels: string[];
  series: Series[];
}) {
  const rows = toLineRows(series, currency);
  const currencyCode = currencyOf(currency);
  return (
    <>
      <LineChart
        className={CHART_HEIGHT_CLASS}
        data={rows}
        margin={CHART_MARGIN}
        xAxis={<XAxis dataKey="label" tickFormatter={(value: string) => value} />}
        yAxis={<YAxis tickFormatter={(value: number) => compactCurrency(value, currencyCode)} width={48} />}
      >
        <Grid vertical={false} />
        <ChartTooltip content={<LineTooltip currency={currency} rows={rows} />} />
        {series.map((entry, seriesIndex) => (
          <Line dataKey={seriesKey(seriesIndex)} dot={false} isAnimationActive={false} stroke={seriesColor(seriesIndex)} strokeWidth={2} />
        ))}
      </LineChart>
      <SeriesLegend series={series} />
    </>
  );
}

function AssistantDonutChart({ currency, slices }: { currency?: string; slices: Slice[] }) {
  const currencyCode = currencyOf(currency);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return (
    <>
      <DonutBody slices={slices} />
      <div className="grid grid-cols-2 gap-3 pt-4">
        <Stat label={m.assistant_total()} value={formatDecimalCurrency(total, currencyCode)} />
        <Stat label={m.assistant_categories()} value={String(slices.length)} />
      </div>
    </>
  );
}

function Card({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <div className="space-y-2 rounded-xl border bg-card p-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

const components = {
  barChart: defineComponent({
    component: AssistantBarChart,
    props: z.object({
      currency: z.string().optional(),
      labels: z.array(z.string()),
      series: z.array(z.object({ name: z.string(), values: z.array(z.number()) })),
    }),
    render: ({ props }) => (
      <Card title={m.assistant_chart_title()}>
        <AssistantBarChart currency={props.currency} labels={props.labels} series={props.series} />
      </Card>
    ),
  }),
  donutChart: defineComponent({
    component: AssistantDonutChart,
    props: z.object({
      currency: z.string().optional(),
      slices: z.array(
        z.object({
          color: z.string(),
          key: z.string(),
          label: z.string(),
          value: z.number(),
        })
      ),
    }),
    render: ({ props }) => (
      <Card title={m.assistant_donut_title()}>
        <AssistantDonutChart currency={props.currency} slices={props.slices} />
      </Card>
    ),
  }),
  lineChart: defineComponent({
    component: AssistantLineChart,
    props: z.object({
      currency: z.string().optional(),
      labels: z.array(z.string()),
      series: z.array(z.object({ name: z.string(), values: z.array(z.number()) })),
    }),
    render: ({ props }) => (
      <Card title={m.assistant_chart_title()}>
        <AssistantLineChart currency={props.currency} labels={props.labels} series={props.series} />
      </Card>
    ),
  }),
  stat: defineComponent({
    component: Stat,
    props: z.object({
      label: z.string(),
      value: z.string(),
    }),
    render: ({ props }) => <Stat label={props.label} value={props.value} />,
  }),
};

export const assistantUiLibrary: LibraryDefinition<typeof ASSISTANT_UI> = createLibrary(
  ASSISTANT_UI,
  components
);
