import type { RecurringCategoryRow } from "@freenary/app-model/recurring";

import { useCategoryColor, useCategoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card } from "@/shared/ui";
import { ShareRow, WidgetNote } from "@/widgets/dashboard";

import { wholePercent } from "../model/insight-text";

const PERCENT = 100;

export const CategoryShares = ({
  currency,
  rows,
}: {
  currency: string;
  rows: readonly RecurringCategoryRow[];
}) => {
  const colorOf = useCategoryColor();
  const labelOf = useCategoryLabel();
  const total = rows.reduce((sum, { monthlyMinor }) => sum + monthlyMinor, 0);

  return (
    <Card title={m.budget_recurring_view_categories()}>
      {total > 0 ? (
        rows.map(({ category, monthlyMinor }) => (
          <ShareRow
            amount={formatCurrency(monthlyMinor, currency)}
            color={colorOf(category)}
            key={category}
            name={labelOf(category)}
            percent={(monthlyMinor / total) * PERCENT}
            share={wholePercent(monthlyMinor / total)}
          />
        ))
      ) : (
        <WidgetNote>{m.budget_recurring_categories_empty()}</WidgetNote>
      )}
    </Card>
  );
};
