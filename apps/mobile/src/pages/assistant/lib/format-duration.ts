import { durationLabel } from "@freenary/app-model/duration-label";

import { getLocale } from "@/paraglide/runtime.js";

export const formatDuration = (ms: number): string =>
  durationLabel(ms, getLocale());
