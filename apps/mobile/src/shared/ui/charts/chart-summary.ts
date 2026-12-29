export interface LabelledValue {
  readonly label: string;
  readonly value: number;
}

export type FormatValue = (value: number) => string;

const pair = (
  { label, value }: LabelledValue,
  formatValue: FormatValue
): string => `${label} ${formatValue(value)}`;

export const summaryOf = (
  title: string,
  values: readonly LabelledValue[],
  formatValue: FormatValue
): string =>
  [title, ...values.map((entry) => pair(entry, formatValue))].join(". ");

export const groupSummaryOf = (
  title: string,
  groups: readonly { label: string; values: readonly LabelledValue[] }[],
  formatValue: FormatValue
): string =>
  [
    title,
    ...groups.map(
      ({ label, values }) =>
        `${label}: ${values.map((entry) => pair(entry, formatValue)).join(", ")}`
    ),
  ].join(". ");
