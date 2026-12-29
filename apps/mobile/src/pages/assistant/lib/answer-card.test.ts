import { describe, expect, it } from "bun:test";

import { answerCardOf } from "./answer-card";

const PROGRAM = `root = Card("Spending", [total, chart])
total = Stat("Total spent", 1834.2, "EUR")
chart = BarChart(["May", "June"], [{name: "Out", values: [10, 20]}], "EUR")`;

describe("answerCardOf", () => {
  it("reads the title, the figures and the chart", () => {
    expect(answerCardOf(PROGRAM)).toEqual({
      isBroken: false,
      parts: [
        {
          kind: "Stat",
          props: { currency: "EUR", label: "Total spent", value: 1834.2 },
        },
        {
          kind: "BarChart",
          props: {
            currency: "EUR",
            labels: ["May", "June"],
            series: [{ name: "Out", values: [10, 20] }],
          },
        },
      ],
      title: "Spending",
    });
  });

  it("shows what already arrived while the rest is still written", () => {
    const partial = answerCardOf(PROGRAM.slice(0, PROGRAM.indexOf("chart =")));

    expect(partial?.title).toBe("Spending");
    expect(partial?.parts.map(({ kind }) => kind)).toEqual(["Stat"]);
  });

  it("has nothing to show for a program without a card", () => {
    expect(answerCardOf("")).toBeNull();
  });

  it("marks a card whose chart is not valid as broken", () => {
    expect(
      answerCardOf('root = Card("Spending", [Table(["a"])])')?.isBroken
    ).toBe(true);
  });
});
