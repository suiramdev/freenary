import type { BankLinking } from "@freenary/app-model/bank-linking";

export type OnboardingStep = "budget" | "country" | "month" | "start";

const EVERY_STEP = ["country", "start", "month", "budget"] as const;

export const onboardingStepsOf = (
  bankLinking: BankLinking
): readonly OnboardingStep[] =>
  bankLinking === "unavailable"
    ? EVERY_STEP.filter((step) => step !== "start")
    : EVERY_STEP;

export const stepAfter = (
  step: OnboardingStep,
  steps: readonly OnboardingStep[]
): OnboardingStep => steps[steps.indexOf(step) + 1] ?? step;

export const stepBefore = (
  step: OnboardingStep,
  steps: readonly OnboardingStep[]
): OnboardingStep | null => steps[steps.indexOf(step) - 1] ?? null;
