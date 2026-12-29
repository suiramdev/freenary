import type {
  RecurringInsight,
  RecurringTrend,
} from "@freenary/app-model/recurring";
import { numberFormat } from "@freenary/domain/number-format";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";

export const wholePercent = (ratio: number): string =>
  numberFormat(getLocale(), {
    maximumFractionDigits: 0,
    style: "percent",
  }).format(ratio);

const trendText = ({ direction, ratio }: RecurringTrend): string => {
  if (direction === "flat") {
    return m.budget_recurring_insight_trend_flat();
  }

  const percent = wholePercent(Math.abs(ratio));

  return direction === "up"
    ? m.budget_recurring_insight_trend_up({ percent })
    : m.budget_recurring_insight_trend_down({ percent });
};

export const insightTextOf = (
  insights: readonly RecurringInsight[],
  kind: "due-soon" | "top-annual" | "trend",
  currency: string
): string | null => {
  const insight = insights.find((candidate) => candidate.kind === kind);

  if (insight?.kind === "due-soon") {
    return m.budget_recurring_insight_due({
      count: insight.count,
      days: insight.days,
    });
  }

  if (insight?.kind === "top-annual") {
    return m.budget_recurring_insight_top({
      amount: formatCurrency(insight.annualMinor, currency),
      merchant: insight.label,
    });
  }

  return insight?.kind === "trend" ? trendText(insight.trend) : null;
};
