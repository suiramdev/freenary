import { expect, test } from "bun:test";

import { groupSummaryOf, summaryOf } from "./chart-summary";

const euros = (value: number) => `€${value}`;

test("summaryOf reads the title then every value", () => {
  expect(
    summaryOf(
      "Spending",
      [
        { label: "Rent", value: 780 },
        { label: "Other", value: 20 },
      ],
      euros
    )
  ).toBe("Spending. Rent €780. Other €20");
});

test("groupSummaryOf reads each group with its values", () => {
  expect(
    groupSummaryOf(
      "Months",
      [
        {
          label: "Jul",
          values: [
            { label: "In", value: 3 },
            { label: "Out", value: 2 },
          ],
        },
      ],
      euros
    )
  ).toBe("Months. Jul: In €3, Out €2");
});
