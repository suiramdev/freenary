import { moneyFlowOf as flowOf } from "@freenary/app-model/money-flow";
import type { MoneyFlowData } from "@freenary/app-model/money-flow";
import type { SankeyFlow } from "@freenary/app-model/sankey-flow";

import { categoryChartColor, categoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { CHART_COLOR_VARS } from "@/shared/lib/chart-colors";

export const moneyFlowOf = (flow: MoneyFlowData): SankeyFlow =>
  flowOf(flow, {
    categoryColor: categoryChartColor,
    categoryLabel,
    colors: {
      income: CHART_COLOR_VARS.green,
      neutral: CHART_COLOR_VARS.grey,
      saved: CHART_COLOR_VARS.blue,
    },
    labels: {
      fromBalance: m.home_flow_from_balance(),
      left: m.home_flow_left(),
      other: m.home_flow_other(),
      otherIncome: m.category_other_income(),
      saved: m.home_flow_saved(),
    },
  });
