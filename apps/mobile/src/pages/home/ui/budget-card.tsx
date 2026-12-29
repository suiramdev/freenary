import { plannedLines } from "@freenary/app-model/dashboard-finance";
import type { BudgetLine } from "@freenary/app-model/dashboard-finance";
import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import { numberFormat } from "@freenary/domain/number-format";
import { useRouter } from "expo-router";
import type { Temporal } from "temporal-polyfill";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card } from "@/shared/ui";
import {
  ShareRow,
  useMonthBudget,
  WidgetBody,
  WidgetHeadline,
  WidgetNote,
} from "@/widgets/dashboard";

const LINES_SHOWN = 3;
const LOADING_HEIGHT = 190;
const PERCENT = 100;

const WHOLE_PERCENT: Intl.NumberFormatOptions = {
  maximumFractionDigits: 0,
  style: "percent",
};

const BudgetRow = ({
  currency,
  line: { actual, category, planned },
}: {
  currency: string;
  line: BudgetLine;
}) => {
  const colorOf = useCategoryColor();
  const isOver = actual > planned;
  const amount = formatCurrency(Math.abs(planned - actual), currency);

  return (
    <ShareRow
      amount={
        isOver ? m.home_budget_over({ amount }) : m.home_budget_left({ amount })
      }
      amountTone={isOver ? "destructive" : "default"}
      color={colorOf(category)}
      isOver={isOver}
      name={categoryLabel(category)}
      percent={(isOver ? planned / actual : actual / planned) * PERCENT}
      share={numberFormat(getLocale(), WHOLE_PERCENT).format(actual / planned)}
    />
  );
};

export const BudgetCard = ({ today }: { today: Temporal.PlainDate }) => {
  const router = useRouter();
  const { query } = useMonthBudget(today);

  return (
    <Card
      action={{
        label: m.home_see_all(),
        onPress: () => router.push("/budget"),
      }}
      title={m.home_budget_title()}
    >
      <WidgetBody
        errorMessage={m.widget_budgets_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.widget_budgets_loading()}
        query={query}
      >
        {({ categories, currency }) => {
          const totals = budgetTotalsOf(categories);

          if (totals === null) {
            return (
              <WidgetNote
                action={{
                  label: m.widget_budgets_set_up(),
                  onPress: () => router.push("/budget/edit"),
                }}
              >
                {m.widget_budgets_empty()}
              </WidgetNote>
            );
          }

          return (
            <>
              <WidgetHeadline
                note={m.home_budget_of({
                  amount: formatCurrency(totals.plannedMinor, currency),
                })}
                value={formatCurrency(totals.spentMinor, currency)}
              />
              {plannedLines(categories)
                .toSorted((a, b) => b.actual / b.planned - a.actual / a.planned)
                .slice(0, LINES_SHOWN)
                .map((line) => (
                  <BudgetRow
                    currency={currency}
                    key={line.category}
                    line={line}
                  />
                ))}
            </>
          );
        }}
      </WidgetBody>
    </Card>
  );
};
