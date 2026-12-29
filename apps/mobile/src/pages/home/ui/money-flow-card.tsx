import { moneyFlowOf } from "@freenary/app-model/money-flow";
import type { Temporal } from "temporal-polyfill";

import { categoryLabel, useCategoryColor } from "@/entities/category";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { Card } from "@/shared/ui";
import { SankeyChart } from "@/shared/ui/charts";
import {
  useMonthSankey,
  WidgetBody,
  WidgetHeadline,
  WidgetNote,
} from "@/widgets/dashboard";

const LOADING_HEIGHT = 300;

export const MoneyFlowCard = ({ today }: { today: Temporal.PlainDate }) => {
  const colors = useColors();
  const categoryColor = useCategoryColor();
  const query = useMonthSankey(today);

  return (
    <Card
      action={{
        label: m.home_flow_transactions(),
        onPress: () => showTransactions({}),
      }}
      title={m.home_flow_title()}
    >
      <WidgetBody
        errorMessage={m.home_flow_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.budget_cash_flow_loading()}
        query={query}
      >
        {(sankey) =>
          sankey.totalIncome > 0 ? (
            <>
              <WidgetHeadline
                note={m.home_flow_came_in()}
                value={formatCurrency(sankey.totalIncome, sankey.currency)}
              />
              <SankeyChart
                accessibilityLabel={m.home_flow_chart_label()}
                flow={moneyFlowOf(sankey, {
                  categoryColor,
                  categoryLabel,
                  colors: {
                    income: colors.category.green,
                    neutral: colors.category.grey,
                    saved: colors.category.blue,
                  },
                  labels: {
                    fromBalance: m.home_flow_from_balance(),
                    left: m.home_flow_left(),
                    other: m.home_flow_other(),
                    otherIncome: m.category_other_income(),
                    saved: m.home_flow_saved(),
                  },
                })}
                formatValue={(minor) => formatCurrency(minor, sankey.currency)}
              />
            </>
          ) : (
            <WidgetNote>{m.budget_cash_flow_empty()}</WidgetNote>
          )
        }
      </WidgetBody>
    </Card>
  );
};
