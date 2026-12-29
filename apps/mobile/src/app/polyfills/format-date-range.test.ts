import { describe, expect, it } from "bun:test";

import { formatDateRange } from "./format-date-range";

const range = (locale: string, from: string, to: string): string =>
  formatDateRange(
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
      year: "numeric",
    }),
    new Date(from),
    new Date(to)
  );

describe("formatDateRange", () => {
  it("writes the year once inside a year", () => {
    expect(range("en", "2026-06-25", "2026-07-24")).toBe(
      "Jun 25 – Jul 24, 2026"
    );

    expect(range("fr", "2026-06-25", "2026-07-24")).toBe(
      "25 juin – 24 juil. 2026"
    );
  });

  it("writes both years across a new year", () => {
    expect(range("en", "2026-12-25", "2027-01-24")).toBe(
      "Dec 25, 2026 – Jan 24, 2027"
    );
  });
});
