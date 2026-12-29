import {
  topCategories,
  unsortedSpendMinor,
} from "@freenary/app-model/dashboard-finance";
import type { CategoryShare } from "@freenary/app-model/dashboard-finance";
import type { SpendingBreakdown } from "@freenary/app-model/dashboard-outputs";
import type { TransactionFilter } from "@freenary/domain/transaction-filters";
import { Pressable, StyleSheet } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

import { formatShare } from "../lib/percent";
import { useMonthBreakdown } from "../model/queries";
import { ShareRow } from "./share-row";
import { UnconvertedNote } from "./unconverted-note";
import { WidgetBody, WidgetCard, WidgetNote } from "./widget-card";

const UNSORTED_FILTERS: TransactionFilter[] = [
  { field: "category", operator: "is", values: ["uncategorised"] },
];

const PERCENT = 100;
const LOADING_HEIGHT = 150;

const styles = StyleSheet.create({ pressed: { opacity: 0.6 } });

const CategoryRow = ({
  currency,
  onAsk,
  row: { amountMinor, category, share },
}: {
  currency: string;
  onAsk?: (question: string) => void;
  row: CategoryShare;
}) => {
  const colorOf = useCategoryColor();
  const name = categoryLabel(category);
  const amount = formatCurrency(amountMinor, currency);
  const question = m.widget_ask_category({ amount, category: name });
  const content = (
    <ShareRow
      amount={amount}
      color={colorOf(category)}
      name={name}
      percent={share * PERCENT}
      share={formatShare(share)}
    />
  );

  return onAsk ? (
    <Pressable
      accessibilityHint={question}
      accessibilityLabel={`${name}, ${amount}, ${formatShare(share)}`}
      accessibilityRole="button"
      onPress={() => onAsk(question)}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  ) : (
    content
  );
};

const TopCategories = ({
  breakdown: { categories, currency, unconvertedCount },
  count,
  onAsk,
}: {
  breakdown: SpendingBreakdown;
  count: number;
  onAsk?: (question: string) => void;
}) => {
  const rows = topCategories(categories, count);
  const unsortedMinor = unsortedSpendMinor(categories);

  return (
    <>
      {rows.map((row) => (
        <CategoryRow
          currency={currency}
          key={row.category}
          onAsk={onAsk}
          row={row}
        />
      ))}
      {onAsk && rows.length > 0 ? (
        <WidgetNote>{m.widget_top_categories_hint()}</WidgetNote>
      ) : null}
      {rows.length === 0 && unsortedMinor === 0 ? (
        <WidgetNote>{m.home_categories_empty()}</WidgetNote>
      ) : null}
      {unsortedMinor > 0 ? (
        <WidgetNote
          action={{
            label: m.home_categories_unsorted_review(),
            onPress: () => {
              showTransactions({ filters: UNSORTED_FILTERS });
            },
          }}
        >
          {m.home_categories_unsorted({
            amount: formatCurrency(unsortedMinor, currency),
          })}
        </WidgetNote>
      ) : null}
      <UnconvertedNote counts={{ transactions: unconvertedCount }} />
    </>
  );
};

export const TopCategoriesWidget = ({
  count,
  onAsk,
  title,
  today,
}: {
  count: number;
  onAsk?: (question: string) => void;
  title?: string;
  today: Temporal.PlainDate;
}) => (
  <WidgetCard title={title ?? m.home_categories_title()}>
    <WidgetBody
      errorMessage={m.home_categories_error()}
      loadingHeight={LOADING_HEIGHT}
      loadingLabel={m.home_categories_loading()}
      query={useMonthBreakdown(today)}
    >
      {(breakdown) => (
        <TopCategories breakdown={breakdown} count={count} onAsk={onAsk} />
      )}
    </WidgetBody>
  </WidgetCard>
);
