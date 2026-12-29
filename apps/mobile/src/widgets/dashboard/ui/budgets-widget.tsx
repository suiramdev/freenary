import {
  daysLeftInMonth,
  plannedLines,
} from "@freenary/app-model/dashboard-finance";
import type { BudgetLine } from "@freenary/app-model/dashboard-finance";
import type { MonthBudget } from "@freenary/app-model/dashboard-outputs";
import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import { useRouter } from "expo-router";
import type { Temporal } from "temporal-polyfill";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";

import { formatShare } from "../lib/percent";
import { useMonthBudget } from "../model/queries";
import { ShareRow } from "./share-row";
import { UnconvertedNote } from "./unconverted-note";
import {
  WidgetBody,
  WidgetCard,
  WidgetHeadline,
  WidgetHint,
  WidgetNote,
} from "./widget-card";

const PERCENT = 100;
const LOADING_HEIGHT = 190;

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
  const filled = isOver ? planned / actual : actual / planned;

  return (
    <ShareRow
      amount={
        isOver ? m.home_budget_over({ amount }) : m.home_budget_left({ amount })
      }
      amountTone={isOver ? "destructive" : "default"}
      color={colorOf(category)}
      isOver={isOver}
      name={categoryLabel(category)}
      percent={filled * PERCENT}
      share={formatShare(actual / planned)}
    />
  );
};

const Budgets = ({ budget }: { budget: MonthBudget }) => {
  const router = useRouter();
  const totals = budgetTotalsOf(budget.categories);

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
          amount: formatCurrency(totals.plannedMinor, budget.currency),
        })}
        value={formatCurrency(totals.spentMinor, budget.currency)}
      />
      {plannedLines(budget.categories).map((line) => (
        <BudgetRow currency={budget.currency} key={line.category} line={line} />
      ))}
      <UnconvertedNote counts={{ transactions: budget.unconvertedCount }} />
    </>
  );
};

export const BudgetsWidget = ({
  title,
  today,
}: {
  title?: string;
  today: Temporal.PlainDate;
}) => {
  const { query, rule } = useMonthBudget(today);

  return (
    <WidgetCard
      title={title ?? m.widget_budgets_title()}
      trailing={
        <WidgetHint>
          {m.widget_budget_days_left({ count: daysLeftInMonth(today, rule) })}
        </WidgetHint>
      }
    >
      <WidgetBody
        errorMessage={m.widget_budgets_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.widget_budgets_loading()}
        query={query}
      >
        {(budget) => <Budgets budget={budget} />}
      </WidgetBody>
    </WidgetCard>
  );
};
