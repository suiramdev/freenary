import { currencyFormatters } from "@freenary/app-model/currency-formatters";

import { getLocale } from "@/paraglide/runtime.js";

export const {
  formatCurrency,
  formatDecimalCurrency,
  currencyAffix,
  formatAmountInput,
  formatCompactCurrency,
  formatSignedCurrency,
  formatCurrencyParts,
} = currencyFormatters(getLocale);

export type { CurrencyParts } from "@freenary/app-model/currency-formatters";
