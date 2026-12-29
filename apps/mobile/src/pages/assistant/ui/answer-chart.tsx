import { numberFormat } from "@freenary/domain/number-format";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { useColors } from "@/shared/theme";
import type { Colors } from "@/shared/theme";
import { Card, Skeleton, Stat, Text } from "@/shared/ui";
import {
  BarChart,
  ChartLegend,
  DonutChart,
  LineChart,
} from "@/shared/ui/charts";

import { answerCardOf } from "../lib/answer-card";
import type {
  CardPart,
  DonutPart,
  SeriesPart,
  StatPart,
} from "../lib/answer-card";

const styles = StyleSheet.create({
  parts: { gap: 16 },
  stat: { flexBasis: "40%", flexGrow: 1 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
});

const DRAWING_HEIGHT = 176;

const ISO_CURRENCY_CODE = /^[A-Z]{3}$/u;

const paletteOf = ({ category }: Colors): string[] => [
  category.blue,
  category.orange,
  category.teal,
  category.purple,
  category.pink,
  category.green,
  category.grey,
];

const colorAt = (palette: readonly string[], index: number): string =>
  palette[index % palette.length] ?? "";

const currencyStyle = (currency: string | undefined) =>
  currency !== undefined && ISO_CURRENCY_CODE.test(currency)
    ? { currency, style: "currency" as const }
    : {};

const amountFormat = (currency: string | undefined) => (value: number) =>
  numberFormat(getLocale(), currencyStyle(currency)).format(value);

const compactFormat = (currency: string | undefined) => (value: number) =>
  numberFormat(getLocale(), {
    ...currencyStyle(currency),
    maximumFractionDigits: 1,
    notation: "compact",
  }).format(value);

const AnswerStat = ({ props }: { props: StatPart["props"] }) => (
  <Stat
    label={props.label}
    style={styles.stat}
    surface="plain"
    value={amountFormat(props.currency)(props.value)}
  />
);

const SeriesChart = ({ part, title }: { part: SeriesPart; title: string }) => {
  const palette = paletteOf(useColors());
  const { currency, labels, series } = part.props;
  const formatting = {
    accessibilityLabel: title,
    formatTick: compactFormat(currency),
    formatValue: amountFormat(currency),
  };

  const entries = series.map(({ name }, index) => ({
    color: colorAt(palette, index),
    id: `${index}-${name}`,
    label: name,
  }));

  return (
    <View>
      {part.kind === "BarChart" ? (
        <BarChart
          {...formatting}
          groups={labels.map((label, index) => ({
            id: `${index}-${label}`,
            label,
            values: series.map(({ values }) => values[index] ?? 0),
          }))}
          series={entries}
        />
      ) : (
        <LineChart
          {...formatting}
          series={entries.map((entry, index) => ({
            ...entry,
            points: (series[index]?.values ?? [])
              .slice(0, labels.length)
              .map((y, x) => ({ x, y })),
          }))}
          xLabels={labels.map((label, x) => ({ label, x }))}
        />
      )}
      {entries.length > 1 ? <ChartLegend entries={entries} /> : null}
    </View>
  );
};

const AnswerDonut = ({
  props,
  title,
}: {
  props: DonutPart["props"];
  title: string;
}) => {
  const palette = paletteOf(useColors());
  const formatValue = amountFormat(props.currency);
  const segments = props.labels.flatMap((label, index) => {
    const value = props.values[index];

    return value === undefined
      ? []
      : [
          {
            color: colorAt(palette, index),
            id: `${index}-${label}`,
            label,
            value,
          },
        ];
  });

  return (
    <View>
      <DonutChart
        accessibilityLabel={title}
        centerLabel={m.chart_total()}
        centerValue={compactFormat(props.currency)(
          segments.reduce((sum, { value }) => sum + value, 0)
        )}
        formatValue={formatValue}
        segments={segments}
      />
      <ChartLegend
        entries={segments.map(({ value, ...segment }) => ({
          ...segment,
          value: formatValue(value),
        }))}
      />
    </View>
  );
};

const ChartPart = ({
  part,
  title,
}: {
  part: Exclude<CardPart, StatPart>;
  title: string;
}) =>
  part.kind === "DonutChart" ? (
    <AnswerDonut props={part.props} title={title} />
  ) : (
    <SeriesChart part={part} title={title} />
  );

const isStat = (part: CardPart): part is StatPart => part.kind === "Stat";

export const AnswerChart = ({
  isDrawing,
  program,
}: {
  isDrawing: boolean;
  program: string;
}) => {
  const card = answerCardOf(program);

  if (!isDrawing && (card === null || card.isBroken)) {
    return (
      <Text size="footnote" tone="muted">
        {m.assistant_chart_failed()}
      </Text>
    );
  }

  const title = card?.title ?? m.assistant_chart_label();
  const parts = card?.parts ?? [];
  const stats = parts.filter(isStat);
  const charts = parts.filter((part) => !isStat(part));

  return (
    <Card title={title}>
      <View style={styles.parts}>
        {stats.length > 0 ? (
          <View style={styles.stats}>
            {stats.map(({ props }, index) => (
              <AnswerStat key={index} props={props} />
            ))}
          </View>
        ) : null}
        {charts.map((part, index) => (
          <ChartPart key={index} part={part} title={title} />
        ))}
        {isDrawing && charts.length === 0 ? (
          <Skeleton height={DRAWING_HEIGHT} radius={12} />
        ) : null}
      </View>
    </Card>
  );
};
