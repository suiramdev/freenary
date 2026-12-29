import { describe, expect, it } from "bun:test";

import { onboardingStepsOf, stepAfter, stepBefore } from "./steps";

describe("onboardingStepsOf", () => {
  it("asks where to start only when a bank can be connected", () => {
    expect(onboardingStepsOf("available")).toHaveLength(4);
    expect(onboardingStepsOf("unavailable")).toEqual([
      "country",
      "month",
      "budget",
    ]);
  });
});

it("walks the steps both ways", () => {
  const steps = onboardingStepsOf("unavailable");

  expect(stepAfter("country", steps)).toBe("month");
  expect(stepBefore("month", steps)).toBe("country");
  expect(stepBefore("country", steps)).toBeNull();
  expect(stepAfter("budget", steps)).toBe("budget");
});
