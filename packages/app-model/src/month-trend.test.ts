import { expect, test } from "bun:test";

import { CALENDAR_BUDGET_MONTH } from "@freenary/domain/budget-month";
import { Temporal } from "temporal-polyfill";

import { monthTrendOf } from "./month-trend";

test("continues this month's spending at the pace reached today", () => {
  const trend = monthTrendOf({
    current: {
      periods: [
        { incoming: 0, label: "2025-11-01", outgoing: 100 },
        { incoming: 0, label: "2025-11-10", outgoing: 200 },
      ],
    },
    previous: {
      periods: [{ incoming: 0, label: "2025-10-05", outgoing: 700 }],
    },
    rule: CALENDAR_BUDGET_MONTH,
    today: Temporal.PlainDate.from("2025-11-10"),
  });

  expect(trend.start.toString()).toBe("2025-11-01");
  expect(trend.end.toString()).toBe("2025-11-30");
  expect(trend.todayIndex).toBe(9);
  expect(trend.projectedMinor).toBe(900);
  expect(trend.rows).toHaveLength(30);
  expect(trend.rows[9]?.currentMinor).toBe(300);
  expect(trend.rows.at(-1)).toMatchObject({
    currentMinor: 900,
    previousMinor: 700,
  });
});
