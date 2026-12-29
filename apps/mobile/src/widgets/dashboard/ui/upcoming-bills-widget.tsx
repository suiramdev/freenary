import {
  commitmentsDue,
  UPCOMING_ROWS_SHOWN,
} from "@freenary/app-model/dashboard-finance";
import { reportingTotalOf } from "@freenary/app-model/upcoming-payments";
import type { UpcomingPayment } from "@freenary/app-model/upcoming-payments";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { CategoryIcon } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card, RowGroup, Text } from "@/shared/ui";

import { useRecurring } from "../model/queries";
import { UnconvertedNote } from "./unconverted-note";
import {
  WidgetBody,
  WidgetHint,
  WidgetNote,
  WidgetSection,
} from "./widget-card";

const LOADING_HEIGHT = 192;
const TEXT_INSET = 68;

const styles = StyleSheet.create({
  amounts: { alignItems: "flex-end" },
  notes: { paddingHorizontal: 16 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  text: { flex: 1, gap: 1 },
});

const BillRow = ({
  currency,
  onPress,
  payment,
}: {
  currency: string;
  onPress: () => void;
  payment: UpcomingPayment;
}) => {
  const isConverted =
    payment.currency !== currency && payment.reportingAmountMinor !== null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CategoryIcon category={payment.category} />
      <View style={styles.text}>
        <Text weight="medium">{payment.label}</Text>
        <Text size="footnote" tone="muted">
          {payment.date.toLocaleString(getLocale(), {
            day: "numeric",
            month: "long",
            weekday: "short",
          })}
        </Text>
      </View>
      <View style={styles.amounts}>
        <Text tabular weight="medium">
          {`−${formatCurrency(payment.amountMinor, payment.currency)}`}
        </Text>
        {isConverted ? (
          <Text size="footnote" tabular tone="muted">
            {m.budget_recurring_amount_approx({
              amount: formatCurrency(
                payment.reportingAmountMinor ?? 0,
                currency
              ),
            })}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

export const UpcomingBillsWidget = ({
  days,
  title,
  today,
}: {
  days: number;
  title?: string;
  today: Temporal.PlainDate;
}) => {
  const router = useRouter();
  const query = useRecurring();
  const bills = query.data ? commitmentsDue(query.data, today, days) : [];
  const total = reportingTotalOf(bills);
  const until = today.add({ days });

  return (
    <WidgetSection
      title={title ?? m.home_upcoming_title()}
      trailing={
        query.data && total.includedCount > 0 ? (
          <WidgetHint>
            {m.mobile_dashboard_bills_before({
              amount: formatCurrency(total.totalMinor, query.data.currency),
              date: until.toLocaleString(getLocale(), {
                day: "numeric",
                month: "short",
              }),
            })}
          </WidgetHint>
        ) : null
      }
    >
      <WidgetBody
        errorMessage={m.home_upcoming_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_upcoming_loading()}
        query={query}
      >
        {({ currency }) =>
          bills.length === 0 ? (
            <Card>
              <WidgetNote>{m.home_upcoming_empty({ days })}</WidgetNote>
            </Card>
          ) : (
            <>
              <RowGroup separatorInset={TEXT_INSET}>
                {bills.slice(0, UPCOMING_ROWS_SHOWN).map((payment) => (
                  <BillRow
                    currency={currency}
                    key={payment.id}
                    onPress={() => router.push("/recurring")}
                    payment={payment}
                  />
                ))}
              </RowGroup>
              <View style={styles.notes}>
                {bills.length > UPCOMING_ROWS_SHOWN ? (
                  <WidgetNote>
                    {m.home_upcoming_more({
                      count: bills.length - UPCOMING_ROWS_SHOWN,
                    })}
                  </WidgetNote>
                ) : null}
                <UnconvertedNote
                  counts={{ payments: total.unconvertedCount }}
                />
              </View>
            </>
          )
        }
      </WidgetBody>
    </WidgetSection>
  );
};
