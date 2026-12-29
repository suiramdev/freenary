import { commitmentsDue } from "@freenary/app-model/dashboard-finance";
import { UPCOMING_HORIZON_DAYS } from "@freenary/app-model/recurring";
import { reportingTotalOf } from "@freenary/app-model/upcoming-payments";
import type { RecurringData } from "@freenary/app-model/upcoming-payments";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card, RowGroup } from "@/shared/ui";
import { WidgetHint, WidgetNote, WidgetSection } from "@/widgets/dashboard";

import { PAYMENT_INSET, PaymentRow } from "./payment-row";

export const UpcomingBills = ({
  asOf,
  recurring,
}: {
  asOf: Temporal.PlainDate;
  recurring: RecurringData;
}) => {
  const { currency } = recurring;
  const bills = commitmentsDue(recurring, asOf, UPCOMING_HORIZON_DAYS);
  const { includedCount, totalMinor } = reportingTotalOf(bills);
  const companies = new Map(
    recurring.items.map(({ merchantKey, merchantName }) => [
      merchantKey,
      merchantName ?? merchantKey,
    ])
  );

  return (
    <WidgetSection
      title={m.home_upcoming_title()}
      trailing={
        includedCount > 0 ? (
          <WidgetHint>
            {m.mobile_dashboard_bills_before({
              amount: formatCurrency(totalMinor, currency),
              date: asOf
                .add({ days: UPCOMING_HORIZON_DAYS + 1 })
                .toLocaleString(getLocale(), {
                  day: "numeric",
                  month: "short",
                }),
            })}
          </WidgetHint>
        ) : null
      }
    >
      {bills.length === 0 ? (
        <Card>
          <WidgetNote>
            {m.home_upcoming_empty({ days: UPCOMING_HORIZON_DAYS })}
          </WidgetNote>
        </Card>
      ) : (
        <RowGroup separatorInset={PAYMENT_INSET}>
          {bills.map((bill) => (
            <PaymentRow
              amount={`−${formatCurrency(bill.amountMinor, bill.currency)}`}
              category={bill.category}
              company={
                companies.get(bill.id.slice(0, bill.id.lastIndexOf("@"))) ??
                bill.label
              }
              key={bill.id}
              meta={bill.date.toLocaleString(getLocale(), {
                day: "numeric",
                month: "long",
                weekday: "short",
              })}
              note={
                bill.currency !== currency && bill.reportingAmountMinor !== null
                  ? m.budget_recurring_amount_approx({
                      amount: formatCurrency(
                        bill.reportingAmountMinor,
                        currency
                      ),
                    })
                  : undefined
              }
              title={bill.label}
            />
          ))}
        </RowGroup>
      )}
    </WidgetSection>
  );
};
