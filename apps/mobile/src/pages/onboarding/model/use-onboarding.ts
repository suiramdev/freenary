import { todayLocal } from "@freenary/app-model/calendar-day";
import {
  defaultHistoryChoice,
  transactionsFromOf,
} from "@freenary/app-model/transactions-from";
import type { HistoryChoice } from "@freenary/app-model/transactions-from";
import {
  DEFAULT_BUDGET_MONTH_ANCHOR,
  DEFAULT_BUDGET_MONTH_START_DAY,
} from "@freenary/domain/budget-month";
import type { BudgetMonthSetting } from "@freenary/domain/budget-month";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Alert } from "react-native";

import { refreshViewer, signOut } from "@/entities/session";
import { useBankLinking } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { onboardingStepsOf, stepAfter, stepBefore } from "../lib/steps";
import type { OnboardingStep } from "../lib/steps";

const INITIAL_MONTH: BudgetMonthSetting = {
  anchor: DEFAULT_BUDGET_MONTH_ANCHOR,
  country: null,
  startDay: DEFAULT_BUDGET_MONTH_START_DAY,
};

const showError = () =>
  showToast({ text: m.onboarding_error_generic(), tone: "error" });

const confirmLeaving = (): void => {
  Alert.alert(
    m.mobile_onboarding_leave_title(),
    m.mobile_onboarding_leave_text(),
    [
      { style: "cancel", text: m.mobile_onboarding_leave_cancel() },
      {
        onPress: () => {
          void signOut();
        },
        style: "destructive",
        text: m.account_sign_out(),
      },
    ]
  );
};

export const useOnboarding = () => {
  const steps = onboardingStepsOf(useBankLinking());
  const [step, setStep] = useState<OnboardingStep>("country");
  const [taxCountries, setTaxCountries] = useState<readonly string[]>([]);
  const [history, setHistory] = useState<HistoryChoice>(() =>
    defaultHistoryChoice(todayLocal())
  );

  const [budgetMonth, setBudgetMonth] = useState(INITIAL_MONTH);
  const goForward = () => setStep(stepAfter(step, steps));

  const savingStart = useMutation({
    mutationFn: () =>
      client.onboarding.setTransactionsFrom({
        transactionsFrom:
          transactionsFromOf(history, budgetMonth, todayLocal())?.toString() ??
          null,
      }),
    onError: showError,
    onSuccess: goForward,
  });

  const completing = useMutation({
    mutationFn: () =>
      client.onboarding.completeOnboarding({
        budgetMonth,
        taxCountries: [...taxCountries],
      }),
    onError: showError,
    onSuccess: async () => {
      showToast({ text: m.onboarding_completed_toast(), tone: "success" });
      await refreshViewer();
    },
  });

  return {
    budgetMonth,
    handleBack: () => {
      const previous = stepBefore(step, steps);

      if (previous) {
        setStep(previous);
      } else {
        confirmLeaving();
      }
    },
    handleBudgetMonthChange: setBudgetMonth,
    handleCountriesChange: setTaxCountries,
    handleCountryContinue: () => {
      if (
        budgetMonth.country === null ||
        !taxCountries.includes(budgetMonth.country)
      ) {
        setBudgetMonth({ ...budgetMonth, country: taxCountries[0] ?? null });
      }

      goForward();
    },
    handleFinish: () => completing.mutate(),
    handleHistoryChange: setHistory,
    handleMonthContinue: () => {
      if (steps.includes("start")) {
        savingStart.mutate();
      } else {
        goForward();
      }
    },
    handleStartContinue: goForward,
    history,
    isCompleting: completing.isPending,
    isSavingStart: savingStart.isPending,
    place: steps.indexOf(step) + 1,
    step,
    stepCount: steps.length,
    taxCountries,
  };
};
