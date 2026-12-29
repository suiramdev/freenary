import { getRandomValues, randomUUID } from "expo-crypto";

import { formatDateRange } from "./format-date-range";

const fill = <Host, Key extends keyof Host>(
  host: Host,
  key: Key,
  value: Host[Key]
): void => {
  if (host[key] === undefined) {
    Object.defineProperty(host, key, {
      configurable: true,
      value,
      writable: true,
    });
  }
};

const arrays: unknown[] = Array.prototype;

fill(arrays, "toSorted", function toSorted(this: unknown[], compare) {
  // oxlint-disable-next-line unicorn/no-array-sort -- this is toSorted itself
  return [...this].sort(compare);
});

fill(arrays, "toReversed", function toReversed(this: unknown[]) {
  // oxlint-disable-next-line unicorn/no-array-reverse -- this is toReversed itself
  return [...this].reverse();
});

fill(
  Intl.DateTimeFormat.prototype,
  "formatRange",
  function formatRange(this: Intl.DateTimeFormat, from, to) {
    // SAFETY: every caller in the workspace passes two dates.
    return formatDateRange(this, from as Date, to as Date);
  }
);

// SAFETY: expo-crypto implements the two functions the app calls; the rest of Web Crypto is never read.
fill(globalThis, "crypto", { getRandomValues, randomUUID } as Crypto);
