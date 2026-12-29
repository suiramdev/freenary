import { transactionFiltersOf } from "@freenary/app-model/widget-transaction-filters";
import { useRouter } from "expo-router";
import type { Temporal } from "temporal-polyfill";

import { TransactionRow } from "@/entities/transaction";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { Card, LinkAction, RowGroup } from "@/shared/ui";

import { useWidgetTransactions } from "../model/queries";
import type { TransactionsWidgetFilter } from "../model/queries";
import { WidgetBody, WidgetNote, WidgetSection } from "./widget-card";

const LOADING_HEIGHT = 256;
const TEXT_INSET = 68;

export const TransactionsWidget = ({
  title,
  today,
  ...filter
}: TransactionsWidgetFilter & {
  title?: string;
  today: Temporal.PlainDate;
}) => {
  const router = useRouter();

  return (
    <WidgetSection
      title={title ?? m.home_recent_title()}
      trailing={
        <LinkAction
          label={m.home_see_all()}
          onPress={() => {
            showTransactions({
              filters: transactionFiltersOf(filter.categories) ?? [],
              search: filter.search ?? "",
            });
          }}
        />
      }
    >
      <WidgetBody
        errorMessage={m.home_recent_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_recent_loading()}
        query={useWidgetTransactions(today, filter)}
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
    </WidgetSection>
  );
};
