import { UPCOMING_HORIZON_DAYS } from "@freenary/app-model/recurring";
import type { RecurringSummary } from "@freenary/app-model/recurring";
import { numberFormat } from "@freenary/domain/number-format";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Stat } from "@/shared/ui";

import { wholePercent } from "../model/insight-text";

const styles = StyleSheet.create({
  cell: { flex: 1 },
  grid: { gap: 12 },
  row: { flexDirection: "row", gap: 12 },
});

const UNKNOWN = "—";

const remainingTone = (minor: number | null) => {
  if (minor === null || minor === 0) {
    return "default";
  }

  return minor > 0 ? "good" : "over";
};

const shareNote = ({
  denominatorKind,
  share,
}: RecurringSummary): string | undefined => {
  if (share === null) {
    return undefined;
  }

  const percent = wholePercent(share);

  return denominatorKind === "plan"
    ? m.mobile_recurring_share_plan({ percent })
    : m.mobile_recurring_share_income({ percent });
};

export const RecurringStats = ({
  currency,
  summary,
}: {
  currency: string;
  summary: RecurringSummary;
}) => (
  <View style={styles.grid}>
    <View style={styles.row}>
      <Stat
        label={m.budget_recurring_kpi_monthly()}
        note={shareNote(summary)}
        style={styles.cell}
        value={formatCurrency(summary.monthlyMinor, currency)}
      />
      <Stat
        label={m.budget_recurring_kpi_annual()}
        style={styles.cell}
        value={formatCurrency(summary.annualMinor, currency)}
      />
    </View>
    <View style={styles.row}>
      <Stat
        label={m.budget_recurring_kpi_remaining()}
        style={styles.cell}
        tone={remainingTone(summary.remainingMinor)}
        value={
          summary.remainingMinor === null
            ? UNKNOWN
            : formatCurrency(summary.remainingMinor, currency)
        }
      />
      <Stat
        label={m.budget_recurring_kpi_due({ days: UPCOMING_HORIZON_DAYS })}
        note={
          summary.upcomingCount > 0
            ? m.budget_recurring_upcoming_total({
                amount: formatCurrency(summary.upcomingMinor, currency),
              })
            : undefined
        }
        style={styles.cell}
        value={numberFormat(getLocale()).format(summary.upcomingCount)}
      />
    </View>
  </View>
);
