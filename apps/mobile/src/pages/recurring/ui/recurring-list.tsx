import { bankDayOf } from "@freenary/app-model/calendar-day";
import { monthlyEquivalentMinor } from "@freenary/app-model/recurring";
import type { RecurrenceKind } from "@freenary/app-model/recurring";
import type { RecurringGroups } from "@freenary/app-model/recurring-filters";
import { merchantLabel } from "@freenary/app-model/upcoming-payments";
import type { RecurringItem } from "@freenary/app-model/upcoming-payments";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card, RowGroup, Segmented, Text } from "@/shared/ui";
import { WidgetNote } from "@/widgets/dashboard";

import {
  frequencyLabel,
  kindHint,
  kindTabLabel,
  noneOfKindLabel,
} from "../model/recurrence-labels";
import { PAYMENT_INSET, PaymentRow } from "./payment-row";

const VARYING_SPREAD = 0.05;
const KINDS = ["fixed", "behavioral"] as const satisfies RecurrenceKind[];

const styles = StyleSheet.create({
  hint: { paddingHorizontal: 16 },
  list: { gap: 12, paddingTop: 6 },
});

const monthlyAmount = (item: RecurringItem): string => {
  const amount = formatCurrency(monthlyEquivalentMinor(item), item.currency);

  return item.amountSpread > VARYING_SPREAD
    ? m.budget_recurring_amount_approx({ amount })
    : amount;
};

const metaOf = ({ frequency, nextExpected }: RecurringItem): string =>
  `${frequencyLabel(frequency)} · ${bankDayOf(nextExpected).toLocaleString(
    getLocale(),
    { day: "numeric", month: "short", weekday: "short" }
  )}`;

export const RecurringList = ({
  currency,
  groups,
  isFiltered,
}: {
  currency: string;
  groups: RecurringGroups;
  isFiltered: boolean;
}) => {
  const [kind, setKind] = useState<RecurrenceKind>("fixed");
  const { items } = groups[kind];

  return (
    <View style={styles.list}>
      <Segmented
        label={m.nav_budget_recurring()}
        onChange={setKind}
        segments={KINDS.map((listed) => ({
          label: kindTabLabel(
            listed,
            formatCurrency(groups[listed].monthlyMinor, currency)
          ),
          value: listed,
        }))}
        value={kind}
      />
      {items.length === 0 ? (
        <Card>
          <WidgetNote>
            {isFiltered
              ? m.budget_recurring_no_match_body()
              : noneOfKindLabel(kind)}
          </WidgetNote>
        </Card>
      ) : (
        <RowGroup separatorInset={PAYMENT_INSET}>
          {items.map((item) => (
            <PaymentRow
              amount={monthlyAmount(item)}
              category={item.category}
              company={item.merchantName ?? item.merchantKey}
              key={item.merchantKey}
              meta={metaOf(item)}
              note={m.mobile_recurring_a_month()}
              title={merchantLabel(item)}
            />
          ))}
        </RowGroup>
      )}
      <Text size="footnote" style={styles.hint} tone="muted">
        {kindHint(kind)}
      </Text>
    </View>
  );
};
