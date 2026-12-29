import type { SpendingCategory } from "@freenary/domain/taxonomy";

import { wholeTokenPattern } from "./anchor";

export const bankCodeKeywords: readonly [RegExp, SpendingCategory][] = [
  [wholeTokenPattern("loyers?|bail|baux"), "rent-mortgage"],
  [wholeTokenPattern("salaires?|traitements?"), "salary"],
  [
    wholeTokenPattern(
      "imp[oô]ts?|pr[eé]l[eè]vement social|pr[eé]l[eè]vements sociaux"
    ),
    "taxes",
  ],
];

export const merchantQualifiers: readonly string[] = [
  "abonnement",
  "electricite",
  "energie",
  "energies",
  "fibre",
  "forfait",
  "france",
  "gaz",
];
