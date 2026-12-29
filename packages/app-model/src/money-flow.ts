import type {
  CategoryGroup,
  SpendingCategory,
} from "@freenary/domain/taxonomy";

import { apportion } from "./sankey-apportion";
import type { SankeyFlow, SankeyNode } from "./sankey-flow";

export interface MoneyFlowData {
  groups: {
    categories: { category: SpendingCategory; value: number }[];
    group: CategoryGroup;
    value: number;
  }[];
  incomeNodes: { name: string | null; value: number }[];
  moneyLeft: number;
  totalIncome: number;
}

export interface MoneyFlowLook {
  categoryColor: (category: SpendingCategory) => string;
  categoryLabel: (category: SpendingCategory) => string;
  colors: { income: string; neutral: string; saved: string };
  labels: {
    fromBalance: string;
    left: string;
    other: string;
    otherIncome: string;
    saved: string;
  };
}

const CATEGORIES_SHOWN = 4;

const SAVING_GROUPS: ReadonlySet<CategoryGroup> = new Set([
  "investments",
  "transfers",
]);

const totalOf = (parts: readonly { value: number }[]): number =>
  parts.reduce((sum, part) => sum + part.value, 0);

export const moneyFlowOf = (
  { groups, incomeNodes, moneyLeft }: MoneyFlowData,
  { categoryColor, categoryLabel, colors, labels }: MoneyFlowLook
): SankeyFlow => {
  const spending = groups
    .filter(({ group }) => !SAVING_GROUPS.has(group))
    .flatMap(({ categories }) => categories)
    .toSorted((a, b) => b.value - a.value);

  const targets: SankeyNode[] = [
    ...spending.slice(0, CATEGORIES_SHOWN).map(({ category, value }) => ({
      color: categoryColor(category),
      id: `category:${category}`,
      label: categoryLabel(category),
      value,
    })),
    {
      color: colors.neutral,
      id: "other",
      label: labels.other,
      value: totalOf(spending.slice(CATEGORIES_SHOWN)),
    },
    {
      color: colors.saved,
      id: "saved",
      label: labels.saved,
      value: totalOf(groups.filter(({ group }) => SAVING_GROUPS.has(group))),
    },
    {
      color: colors.neutral,
      id: "left",
      label: labels.left,
      value: moneyLeft,
    },
  ].filter(({ value }) => value > 0);

  const sources: SankeyNode[] = [
    ...incomeNodes.map(({ name, value }, index) => ({
      color: colors.income,
      id: `income:${index}`,
      label: name ?? labels.otherIncome,
      value,
    })),
    {
      color: colors.neutral,
      id: "balance",
      label: labels.fromBalance,
      value: totalOf(targets) - totalOf(incomeNodes),
    },
  ].filter(({ value }) => value > 0);

  return {
    columns: [sources, targets],
    links: apportion(sources, targets),
  };
};
