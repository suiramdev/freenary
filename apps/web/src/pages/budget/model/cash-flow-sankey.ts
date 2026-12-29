import {
  foldIncomeSources,
  incomeColorOfCounterpartyName,
} from "@freenary/app-model/income-sources";
import type { IncomeSource } from "@freenary/app-model/income-sources";
import {
  CATEGORY_GROUP_COLORS,
  isCategoryGroup,
  isSpendingCategory,
} from "@freenary/domain/taxonomy";
import type {
  CategoryGroup,
  SpendingCategory,
} from "@freenary/domain/taxonomy";

import {
  categoryChartColor,
  categoryGroupLabel,
  categoryLabel,
} from "@/entities/category";
import type { CategorySelection } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { CHART_COLOR_VARS } from "@/shared/lib/chart-colors";
import { apportion } from "@/shared/lib/sankey";
import type { SankeyFlow, SankeyLink, SankeyNode } from "@/shared/lib/sankey";

export { foldIncomeSources } from "@freenary/app-model/income-sources";
export type { IncomeSource } from "@freenary/app-model/income-sources";

export interface ExpenseCategory {
  category: SpendingCategory;
  value: number;
}

export interface ExpenseGroup {
  categories: ExpenseCategory[];
  group: CategoryGroup;
  value: number;
}

export interface CashFlowData {
  groups: ExpenseGroup[];
  incomeNodes: IncomeSource[];
  moneyLeft: number;
  totalIncome: number;
}

const GROUP_PREFIX = "group:";
const CATEGORY_PREFIX = "category:";
const INCOME_PREFIX = "income:";
const REST_PREFIX = "rest:";
const MONEY_LEFT_ID = `${GROUP_PREFIX}money-left`;
const OTHER_INCOME_ID = "other-income";
const FOLDED_INCOME_ID = `${REST_PREFIX}income`;

export const MAX_CATEGORY_NODES = 7;

export type UnfoldedNodes = ReadonlySet<string> | "all";

const incomeNodeId = (name: string | null) =>
  name === null ? OTHER_INCOME_ID : `${INCOME_PREFIX}${name}`;

const groupNodeId = (group: CategoryGroup) => `${GROUP_PREFIX}${group}`;

const categoryNodeId = (category: SpendingCategory) =>
  `${CATEGORY_PREFIX}${category}`;

const restNodeId = (group: CategoryGroup) => `${REST_PREFIX}${group}`;

export const isFoldedNodeId = (nodeId: string): boolean =>
  nodeId.startsWith(REST_PREFIX);

export const selectionOfNodeId = (nodeId: string): CategorySelection | null => {
  if (nodeId.startsWith(GROUP_PREFIX)) {
    const group = nodeId.slice(GROUP_PREFIX.length);

    return isCategoryGroup(group) ? { group, kind: "group" } : null;
  }

  if (nodeId.startsWith(CATEGORY_PREFIX)) {
    const category = nodeId.slice(CATEGORY_PREFIX.length);

    return isSpendingCategory(category) ? { category, kind: "category" } : null;
  }

  return null;
};

const byValueDescending = (a: { value: number }, b: { value: number }) =>
  b.value - a.value;

const shownCategories = (groups: ExpenseGroup[]): Set<SpendingCategory> =>
  new Set(
    groups
      .flatMap((group) => group.categories)
      .toSorted(byValueDescending)
      .slice(0, MAX_CATEGORY_NODES)
      .map((category) => category.category)
  );

export const toCashFlowSankey = (
  { groups, incomeNodes: allIncomeNodes, moneyLeft }: CashFlowData,
  unfolded: UnfoldedNodes = new Set()
): SankeyFlow => {
  const isUnfolded = (nodeId: string) =>
    unfolded === "all" || unfolded.has(nodeId);

  const incomeNodes = isUnfolded(FOLDED_INCOME_ID)
    ? allIncomeNodes
    : foldIncomeSources(allIncomeNodes);

  const isIncomeFolded = incomeNodes !== allIncomeNodes;
  const incomeId = (name: string | null) =>
    name === null && isIncomeFolded ? FOLDED_INCOME_ID : incomeNodeId(name);

  const shown = shownCategories(groups);
  const groupToCategoryLinks: SankeyLink[] = [];
  const groupNodes: SankeyNode[] = [];
  const categoryNodesInGroupOrder: SankeyNode[] = [];

  for (const group of groups) {
    const id = groupNodeId(group.group);
    groupNodes.push({
      color: CHART_COLOR_VARS[CATEGORY_GROUP_COLORS[group.group]],
      id,
      label: categoryGroupLabel(group.group),
      value: group.value,
    });

    const hidden = isUnfolded(restNodeId(group.group))
      ? []
      : group.categories.filter((category) => !shown.has(category.category));

    const drawn =
      hidden.length > 1
        ? group.categories.filter((category) => shown.has(category.category))
        : group.categories;

    for (const category of drawn) {
      categoryNodesInGroupOrder.push({
        color: categoryChartColor(category.category),
        id: categoryNodeId(category.category),
        label: categoryLabel(category.category),
        value: category.value,
      });

      groupToCategoryLinks.push({
        source: id,
        target: categoryNodeId(category.category),
        value: category.value,
      });
    }

    if (hidden.length > 1) {
      const value = hidden.reduce((sum, category) => sum + category.value, 0);

      categoryNodesInGroupOrder.push({
        color: CHART_COLOR_VARS[CATEGORY_GROUP_COLORS[group.group]],
        id: restNodeId(group.group),
        label: m.budget_cash_flow_other_categories({
          count: hidden.length,
          group: categoryGroupLabel(group.group),
        }),
        value,
      });

      groupToCategoryLinks.push({
        source: id,
        target: restNodeId(group.group),
        value,
      });
    }
  }

  if (moneyLeft > 0) {
    groupNodes.push({
      color: CHART_COLOR_VARS.grey,
      id: MONEY_LEFT_ID,
      label: m.budget_money_left(),
      value: moneyLeft,
    });
  }

  const sources = incomeNodes.map((node) => ({
    id: incomeId(node.name),
    value: node.value,
  }));

  return {
    columns: [
      incomeNodes.map((node) => ({
        color: CHART_COLOR_VARS[incomeColorOfCounterpartyName(node.name)],
        id: incomeId(node.name),
        label: node.name ?? m.category_other_income(),
        value: node.value,
      })),
      groupNodes,
      categoryNodesInGroupOrder,
    ],
    links: [...apportion(sources, groupNodes), ...groupToCategoryLinks],
  };
};
