import { fromMinor, minorUnitDigits } from "@freenary/api/lib/money";

import { getLocale } from "@/paraglide/runtime.js";

const SYMBOL_PROBE_AMOUNT = 1;

const MAX_CACHED_NUMBER_FORMATS = 32;
const numberFormatCache = new Map<string, Intl.NumberFormat>();

const getNumberFormat = (
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat => {
  const locale = getLocale();
  const key = JSON.stringify([locale, options]);
  const cached = numberFormatCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const formatter = new Intl.NumberFormat(locale, options);
  if (numberFormatCache.size >= MAX_CACHED_NUMBER_FORMATS) {
    numberFormatCache.clear();
  }
  numberFormatCache.set(key, formatter);
  return formatter;
};

const currencyFormat = (currency: string) =>
  getNumberFormat({ currency, style: "currency" });

export const formatCurrency = (
  amountMinorUnits: number,
  currency: string
): string =>
  currencyFormat(currency).format(fromMinor(amountMinorUnits, currency));

export const formatDecimalCurrency = (
  amount: number,
  currency: string
): string => currencyFormat(currency).format(amount);

export const currencyAffix = (
  currency: string
): { align: "inline-end" | "inline-start"; symbol: string } => {
  const parts = currencyFormat(currency).formatToParts(SYMBOL_PROBE_AMOUNT);
  const symbolAt = parts.findIndex((part) => part.type === "currency");
  const numberAt = parts.findIndex((part) => part.type === "integer");

  return {
    align: symbolAt > numberAt ? "inline-end" : "inline-start",
    symbol: parts[symbolAt]?.value ?? currency,
  };
};

export const formatAmountInput = (
  amountMinorUnits: number,
  currency: string
): string => {
  const digits = minorUnitDigits(currency);

  return getNumberFormat({
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    trailingZeroDisplay: "stripIfInteger",
    useGrouping: false,
  }).format(fromMinor(amountMinorUnits, currency));
};

export const formatCompactCurrency = (
  amountMinorUnits: number,
  currency: string
): string =>
  getNumberFormat({
    currency,
    maximumFractionDigits: 1,
    notation: "compact",
    style: "currency",
  }).format(fromMinor(amountMinorUnits, currency));

export const formatSignedCurrency = (
  amountMinorUnits: number,
  currency: string
): string =>
  getNumberFormat({
    currency,
    signDisplay: "exceptZero",
    style: "currency",
  }).format(fromMinor(amountMinorUnits, currency));
