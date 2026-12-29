import type { FrequencyRow } from "@freenary/app-model/recurring";
import { numberFormat } from "@freenary/domain/number-format";

import { useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/shared/lib/format-currency";
import { ScatterChart } from "@/shared/ui/charts";
import { WidgetNote } from "@/widgets/dashboard";

export const CostChart = ({
  currency,
  insight,
  rows,
}: {
  currency: string;
  insight: string | null;
  rows: readonly FrequencyRow[];
}) => {
  const colorOf = useCategoryColor();
  const placed = rows.filter(({ perYear }) => perYear > 0);

  if (placed.length === 0) {
    return <WidgetNote>{m.budget_recurring_scatter_empty()}</WidgetNote>;
  }

  return (
    <>
      <ScatterChart
        accessibilityLabel={m.mobile_recurring_scatter_label()}
        dots={placed.map(({ annualMinor, category, id, label, perYear }) => ({
          color: colorOf(category),
          id,
          label,
          x: Math.max(1, Math.round(perYear)),
          y: annualMinor / perYear,
        }))}
        formatTick={(minor) => formatCompactCurrency(minor, currency)}
        formatValue={(minor) => formatCurrency(Math.round(minor), currency)}
        formatX={(perYear) =>
          m.mobile_recurring_times_a_year({
            count: numberFormat(getLocale()).format(perYear),
          })
        }
      />
      <WidgetNote>{m.mobile_recurring_scatter_note()}</WidgetNote>
      {insight ? <WidgetNote>{insight}</WidgetNote> : null}
    </>
  );
};
