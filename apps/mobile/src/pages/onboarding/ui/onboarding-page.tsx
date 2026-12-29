import { useEffect, useEffectEvent } from "react";
import { BackHandler } from "react-native";

import { BudgetMonthForm } from "@/features/budget-month";
import { m } from "@/paraglide/messages.js";
import { Button } from "@/shared/ui";

import { useOnboarding } from "../model/use-onboarding";
import { BudgetStep } from "./budget-step";
import { CountryStep } from "./country-step";
import { StartStep } from "./start-step";
import { StepHeader } from "./step-header";
import { StepScreen } from "./step-screen";

export const OnboardingPage = () => {
  const onboarding = useOnboarding();
  const { budgetMonth, handleBack, place, step, stepCount } = onboarding;
  const handleHardwareBack = useEffectEvent(() => {
    handleBack();

    return true;
  });

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () =>
      handleHardwareBack()
    );

    return () => {
      subscription.remove();
    };
  }, []);

  if (step === "budget") {
    return (
      <BudgetStep
        count={stepCount}
        isCompleting={onboarding.isCompleting}
        onBack={handleBack}
        onFinish={onboarding.handleFinish}
        place={place}
      />
    );
  }

  const steps = {
    country: (
      <CountryStep
        onChange={onboarding.handleCountriesChange}
        onContinue={onboarding.handleCountryContinue}
        selected={onboarding.taxCountries}
      />
    ),
    month: (
      <StepScreen
        footer={
          <Button
            label={m.onboarding_continue()}
            loading={onboarding.isSavingStart}
            onPress={onboarding.handleMonthContinue}
          />
        }
        text={m.onboarding_budget_month_description()}
        title={m.onboarding_budget_month_title()}
      >
        <BudgetMonthForm
          onChange={onboarding.handleBudgetMonthChange}
          value={budgetMonth}
        />
      </StepScreen>
    ),
    start: (
      <StartStep
        budgetMonth={budgetMonth}
        onChange={onboarding.handleHistoryChange}
        onContinue={onboarding.handleStartContinue}
        value={onboarding.history}
      />
    ),
  };

  return (
    <>
      <StepHeader count={stepCount} onBack={handleBack} place={place} />
      {steps[step]}
    </>
  );
};
