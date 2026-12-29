import {
  foldIncomeSources,
  incomeColorOfCounterpartyName,
} from "@freenary/app-model/income-sources";
import type { IncomeSource } from "@freenary/app-model/income-sources";
import { apportion } from "@freenary/app-model/sankey-apportion";
import type { SankeyFlow, SankeyNode } from "@freenary/app-model/sankey-flow";
import { breakdownSlices } from "@freenary/app-model/spending-breakdown";
import type { CategoryAmount } from "@freenary/app-model/spending-breakdown";
import { isSpendingCategory } from "@freenary/domain/taxonomy";
import type {
  CategoryColor,
  SpendingCategory,
} from "@freenary/domain/taxonomy";

const CATEGORY_PREFIX = "category:";
const INCOME_PREFIX = "income:";
const OTHER_INCOME_ID = "other-income";

export const NOT_SPENT_ID = "not-spent";
export const FOLDED_SPENDING_ID = "rest:spending";
export const FOLDED_INCOME_ID = "rest:income";

export interface MonthFlow {
  categories: readonly CategoryAmount[];
  incomeNodes: IncomeSource[];
  moneyLeft: number;
}

export interface FlowLook {
  chartColor: (color: CategoryColor) => string;
  colorOf: (category: SpendingCategory) => string;
  labelOf: (category: SpendingCategory) => string;
  notSpentLabel: string;
  otherIncomeLabel: string;
  otherSpendingLabel: string;
}

export const monthFlowOf = ({
  groups,
  incomeNodes,
  moneyLeft,
}: {
  groups: readonly {
    categories: readonly { category: SpendingCategory; value: number }[];
  }[];
  incomeNodes: IncomeSource[];
  moneyLeft: number;
}): MonthFlow => ({
  categories: groups
    .flatMap(({ categories }) => categories)
    .map(({ category, value }) => ({ amount: value, category }))
    .toSorted((left, right) => right.amount - left.amount),
  incomeNodes,
  moneyLeft,
});

export const flowCategoryOf = (nodeId: string): SpendingCategory | null => {
  const category = nodeId.startsWith(CATEGORY_PREFIX)
    ? nodeId.slice(CATEGORY_PREFIX.length)
    : "";

  return isSpendingCategory(category) ? category : null;
};

export const moneyFlowOf = (
  { categories, incomeNodes, moneyLeft }: MonthFlow,
  look: FlowLook,
  unfolded: ReadonlySet<string>
): SankeyFlow => {
  const categoryNode = ({ amount, category }: CategoryAmount): SankeyNode => ({
    color: look.colorOf(category),
    id: `${CATEGORY_PREFIX}${category}`,
    label: look.labelOf(category),
    value: amount,
  });

  const targets = unfolded.has(FOLDED_SPENDING_ID)
    ? categories.map(categoryNode)
    : breakdownSlices(categories).map((slice) =>
        slice.kind === "category"
          ? categoryNode(slice)
          : {
              color: look.chartColor("grey"),
              id: FOLDED_SPENDING_ID,
              label: look.otherSpendingLabel,
              value: slice.amount,
            }
      );

  if (moneyLeft > 0) {
    targets.push({
      color: look.chartColor("green"),
      id: NOT_SPENT_ID,
      label: look.notSpentLabel,
      value: moneyLeft,
    });
  }

  const shownIncome = unfolded.has(FOLDED_INCOME_ID)
    ? incomeNodes
    : foldIncomeSources(incomeNodes);

  const unnamedId =
    shownIncome === incomeNodes ? OTHER_INCOME_ID : FOLDED_INCOME_ID;

  const sources = shownIncome.map(({ name, value }) => ({
    color: look.chartColor(incomeColorOfCounterpartyName(name)),
    id: name === null ? unnamedId : `${INCOME_PREFIX}${name}`,
    label: name ?? look.otherIncomeLabel,
    value,
  }));

  return { columns: [sources, targets], links: apportion(sources, targets) };
};
