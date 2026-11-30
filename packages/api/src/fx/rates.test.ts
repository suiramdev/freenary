import { describe, expect, it } from "bun:test";

import { missingRateRanges, plannedRateRequests, requestRanges } from "./rates";

const TODAY = new Date("2026-05-10T12:00:00Z");

describe("missingRateRanges", () => {
  it("fetches everything from the earliest day needed when nothing is stored", () => {
    expect(
      missingRateRanges(
        { earliest: null, latest: null },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([{ startDay: "2024-03-01" }]);
  });

  it("starts at 1999-01-01 when a transaction is older", () => {
    expect(
      missingRateRanges(
        { earliest: null, latest: null },
        new Date("1990-06-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([{ startDay: "1999-01-01" }]);
  });

  it("does not backfill when the earliest stored rate is 1999-01-01", () => {
    expect(
      missingRateRanges(
        {
          earliest: new Date("1999-01-01T00:00:00Z"),
          latest: new Date("2026-05-10T00:00:00Z"),
        },
        new Date("1990-06-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([]);
  });

  it("backfills up to the day before the earliest stored rate", () => {
    expect(
      missingRateRanges(
        {
          earliest: new Date("2025-01-02T00:00:00Z"),
          latest: new Date("2026-05-10T00:00:00Z"),
        },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([{ endDay: "2025-01-01", startDay: "2024-03-01" }]);
  });

  it("fetches forward from the day after the latest stored rate", () => {
    expect(
      missingRateRanges(
        {
          earliest: new Date("2024-03-01T00:00:00Z"),
          latest: new Date("2026-05-07T00:00:00Z"),
        },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([{ startDay: "2026-05-08" }]);
  });

  it("does both when the stored rates sit inside the needed span", () => {
    expect(
      missingRateRanges(
        {
          earliest: new Date("2025-01-02T00:00:00Z"),
          latest: new Date("2026-05-07T00:00:00Z"),
        },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([
      { endDay: "2025-01-01", startDay: "2024-03-01" },
      { startDay: "2026-05-08" },
    ]);
  });

  it("asks for nothing when the stored rates cover the span", () => {
    expect(
      missingRateRanges(
        {
          earliest: new Date("2024-01-01T00:00:00Z"),
          latest: new Date("2026-05-10T00:00:00Z"),
        },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([]);
  });
});

describe("requestRanges", () => {
  it("asks for one request when the range fits in a year", () => {
    expect(
      requestRanges({ endDay: "2026-05-01", startDay: "2026-04-01" }, TODAY)
    ).toEqual([{ endDay: "2026-05-01", startDay: "2026-04-01" }]);
  });

  it("ends an open range today", () => {
    expect(requestRanges({ startDay: "2026-05-08" }, TODAY)).toEqual([
      { endDay: "2026-05-10", startDay: "2026-05-08" },
    ]);
  });

  it("splits a long range into requests of at most 366 days", () => {
    expect(requestRanges({ startDay: "2024-03-01" }, TODAY)).toEqual([
      { endDay: "2025-03-01", startDay: "2024-03-01" },
      { endDay: "2026-03-02", startDay: "2025-03-02" },
      { endDay: "2026-05-10", startDay: "2026-03-03" },
    ]);
  });
});

describe("plannedRateRequests", () => {
  it("plans no request when the stored rates cover the span", () => {
    expect(
      plannedRateRequests(
        {
          earliest: new Date("2024-01-01T00:00:00Z"),
          latest: new Date("2026-05-10T00:00:00Z"),
        },
        new Date("2024-03-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([]);
  });

  it("backfills newest first, then fetches forward oldest first", () => {
    expect(
      plannedRateRequests(
        {
          earliest: new Date("2025-06-01T00:00:00Z"),
          latest: new Date("2025-12-31T00:00:00Z"),
        },
        new Date("2023-06-01T00:00:00Z"),
        TODAY
      )
    ).toEqual([
      { endDay: "2025-05-31", startDay: "2024-06-01" },
      { endDay: "2024-05-31", startDay: "2023-06-01" },
      { endDay: "2026-05-10", startDay: "2026-01-01" },
    ]);
  });
});
