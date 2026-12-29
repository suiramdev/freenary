import type { CategoryColor } from "@freenary/domain/taxonomy";

export interface IncomeSource {
  name: string | null;
  value: number;
}

export const MAX_INCOME_NODES = 5;

const DIVIDEND = /dividend|divi/u;
const INTEREST = /interest|ränta/u;
const REFUND = /refund|return/u;

const DEFAULT_INCOME_COLOR: CategoryColor = "green";

export const incomeColorOfCounterpartyName = (
  name: string | null
): CategoryColor => {
  if (name === null) {
    return DEFAULT_INCOME_COLOR;
  }

  const lower = name.toLowerCase();

  if (DIVIDEND.test(lower)) {
    return "purple";
  }

  if (INTEREST.test(lower)) {
    return "blue";
  }

  if (REFUND.test(lower)) {
    return "orange";
  }

  return DEFAULT_INCOME_COLOR;
};

const byValueDescending = (a: IncomeSource, b: IncomeSource) =>
  b.value - a.value;

export const foldIncomeSources = (sources: IncomeSource[]): IncomeSource[] => {
  const named = sources
    .filter((source) => source.name !== null)
    .toSorted(byValueDescending);

  const shownNamed = named.slice(0, MAX_INCOME_NODES - 1);
  const folded = [
    ...named.slice(MAX_INCOME_NODES - 1),
    ...sources.filter((source) => source.name === null),
  ];

  if (named.length < MAX_INCOME_NODES || folded.length === 1) {
    return sources;
  }

  return [
    ...shownNamed,
    {
      name: null,
      value: folded.reduce((sum, source) => sum + source.value, 0),
    },
  ];
};
