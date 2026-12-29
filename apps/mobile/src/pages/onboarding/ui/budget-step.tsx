import { useState } from "react";

import {
  BudgetLineList,
  CategoryPicker,
  useBudgetProfileEditor,
} from "@/features/budget-profile";
import { m } from "@/paraglide/messages.js";
import { Button, ListMessage, Skeleton } from "@/shared/ui";

import { StepHeader } from "./step-header";
import { StepScreen } from "./step-screen";

const LOADING_HEIGHT = 156;

export const BudgetStep = ({
  count,
  isCompleting,
  onBack,
  onFinish,
  place,
}: {
  count: number;
  isCompleting: boolean;
  onBack: () => void;
  onFinish: () => void;
  place: number;
}) => {
  const editor = useBudgetProfileEditor();
  const [isPicking, setIsPicking] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const isBusy = isCompleting || editor.isSaving;

  if (isPicking) {
    return (
      <CategoryPicker
        onClose={() => setIsPicking(false)}
        onPick={(categoryKey) => {
          editor.addLine(categoryKey);
          setIsPicking(false);
        }}
        used={editor.lines.map(({ categoryKey }) => categoryKey)}
      />
    );
  }

  const handleSave = () => {
    setIsSubmitted(true);

    if (!editor.hasProblems) {
      editor.save(undefined, { onSuccess: onFinish });
    }
  };

  const body = () => {
    if (editor.query.data) {
      return (
        <BudgetLineList
          editor={editor}
          onAdd={() => setIsPicking(true)}
          showsProblems={isSubmitted}
          title={m.mobile_budget_per_month()}
        />
      );
    }

    return editor.query.isError ? (
      <ListMessage
        action={{
          label: m.query_error_retry(),
          loading: editor.query.isFetching,
          onPress: () => {
            void editor.query.refetch();
          },
        }}
        icon="circle-alert"
        title={m.settings_budget_load_error_title()}
      />
    ) : (
      <Skeleton height={LOADING_HEIGHT} radius={22} />
    );
  };

  return (
    <>
      <StepHeader count={count} onBack={onBack} place={place} />
      <StepScreen
        footer={
          <>
            <Button
              disabled={editor.lines.length === 0}
              label={m.onboarding_budget_save_and_finish()}
              loading={isBusy}
              onPress={handleSave}
            />
            <Button
              disabled={isBusy}
              label={m.onboarding_budget_skip()}
              onPress={onFinish}
              variant="ghost"
            />
          </>
        }
        text={m.onboarding_budget_description()}
        title={m.onboarding_budget_title()}
      >
        {body()}
      </StepScreen>
    </>
  );
};
