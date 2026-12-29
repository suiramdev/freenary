import { bankDayOf, endOfLocalDay } from "@freenary/app-model/calendar-day";
import { dateOf, utcDateOf } from "@freenary/app-model/date-boundary";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { categoryLabel } from "@/entities/category";
import { TransactionRow, TRANSACTIONS_QUERY_KEY } from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { client } from "@/shared/api";
import { Card, RowGroup, SectionHeader } from "@/shared/ui";
import { WidgetBody, WidgetNote, widgetQuery } from "@/widgets/dashboard";

const TRANSACTIONS_SHOWN = 3;
const MONTHS = 3;
const LOADING_HEIGHT = 192;
const TEXT_INSET = 68;

const styles = StyleSheet.create({ section: { gap: 10, paddingTop: 10 } });

const dayOf = (day: Temporal.PlainDate, today: Temporal.PlainDate): string => {
  if (day.equals(today)) {
    return m.budget_group_today();
  }

  return day.equals(today.subtract({ days: 1 }))
    ? m.budget_group_yesterday()
    : day.toLocaleString(getLocale(), {
        day: "numeric",
        month: "short",
        weekday: "short",
      });
};

const metaOf = (
  { category, date }: Transaction,
  today: Temporal.PlainDate
): string =>
  m.mobile_home_transaction_meta({
    category: categoryLabel(category),
    day: dayOf(bankDayOf(date), today),
  });

export const RecentTransactions = ({
  today,
}: {
  today: Temporal.PlainDate;
}) => {
  const router = useRouter();
  const recent = useQuery({
    meta: { errorShownInline: true },
    queryFn: () =>
      client.budget.getTransactions({
        from: utcDateOf(today.subtract({ months: MONTHS })),
        limit: TRANSACTIONS_SHOWN,
        sort: "date",
        to: dateOf(endOfLocalDay(today)),
      }),
    queryKey: [...TRANSACTIONS_QUERY_KEY, "home", today.toString()],
  });

  return (
    <View style={styles.section}>
      <SectionHeader
        action={{
          label: m.home_see_all(),
          onPress: () => showTransactions({}),
        }}
        title={m.home_recent_title()}
      />
      <WidgetBody
        errorMessage={m.home_recent_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_recent_loading()}
        query={widgetQuery(recent)}
      >
        {({ transactions }) =>
          transactions.length === 0 ? (
            <Card>
              <WidgetNote>{m.widget_transactions_empty()}</WidgetNote>
            </Card>
          ) : (
            <RowGroup separatorInset={TEXT_INSET}>
              {transactions.map((transaction) => (
                <TransactionRow
                  key={transaction.id}
                  meta={metaOf(transaction, today)}
                  onPress={() =>
                    router.push({
                      params: { id: transaction.id },
                      pathname: "/transaction/[id]",
                    })
                  }
                  transaction={transaction}
                />
              ))}
            </RowGroup>
          )
        }
      </WidgetBody>
    </View>
  );
};
