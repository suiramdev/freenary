import { numberFormat } from "@freenary/domain/number-format";

import { getLocale } from "@/paraglide/runtime.js";

const SHARE_FORMAT: Intl.NumberFormatOptions = {
  maximumFractionDigits: 0,
  style: "percent",
};

export const formatShare = (share: number): string =>
  numberFormat(getLocale(), SHARE_FORMAT).format(share);
