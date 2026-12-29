import { MAX_SAVINGS_GOAL_NAME_LENGTH } from "@freenary/domain/savings-goals";
import { useState } from "react";
import { Alert } from "react-native";
import { Temporal } from "temporal-polyfill";

import type { SavingsGoal } from "@/entities/savings-goal";
import { m } from "@/paraglide/messages.js";
import { formatAmountInput } from "@/shared/lib/format-currency";
import {
  Form,
  FormField,
  FormRow,
  FormSection,
  FormSegmented,
  SheetHeader,
} from "@/shared/ui";
import { useToday } from "@/widgets/dashboard";

import { goalProblems, NEW_GOAL } from "../model/goal-draft";
import type { GoalDraft } from "../model/goal-draft";
import { useSaveGoal } from "../model/use-save-goal";
import { FollowedSection } from "./followed-section";
import { TargetDateRows } from "./target-date-rows";

const draftOf = (goal: SavingsGoal, currency: string): GoalDraft => ({
  accountIds: goal.accounts.map(({ id }) => id),
  amount: formatAmountInput(goal.targetMinor, currency),
  category: goal.category ?? NEW_GOAL.category,
  follows: goal.category === null ? "accounts" : "category",
  name: goal.name,
  targetDate:
    goal.targetDate === null ? null : Temporal.PlainDate.from(goal.targetDate),
});

const confirmDeletion = (name: string, onConfirm: () => void): void => {
  Alert.alert(
    m.mobile_goals_delete_title({ name }),
    m.mobile_goals_delete_text(),
    [
      { style: "cancel", text: m.settings_cancel() },
      { onPress: onConfirm, style: "destructive", text: m.goals_delete() },
    ]
  );
};

export const GoalForm = ({
  currency,
  edited,
}: {
  currency: string;
  edited: SavingsGoal | null;
}) => {
  const today = useToday();
  const [draft, setDraft] = useState(() =>
    edited ? draftOf(edited, currency) : NEW_GOAL
  );

  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isBusy, remove, save } = useSaveGoal({ currency, edited });
  const problems = goalProblems(draft, currency);
  const update = (patch: Partial<GoalDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = () => {
    setIsSubmitted(true);

    if (problems.size === 0) {
      save(draft);
    }
  };

  return (
    <>
      <SheetHeader
        submit={{
          isDisabled: isBusy,
          label: edited ? m.settings_save_changes() : m.goals_create(),
          onPress: handleSubmit,
        }}
        title={edited ? m.goals_edit_title() : m.goals_new_title()}
      />
      <Form>
        <FormSection>
          <FormField
            error={
              isSubmitted && problems.has("name")
                ? m.settings_error_name_required()
                : null
            }
            label={m.settings_field_name()}
            maxLength={MAX_SAVINGS_GOAL_NAME_LENGTH}
            onChange={(name) => update({ name })}
            placeholder={m.goals_name_placeholder()}
            value={draft.name}
          />
          <FormField
            error={
              isSubmitted && problems.has("amount")
                ? m.goals_error_amount()
                : null
            }
            keyboardType="decimal-pad"
            label={`${m.goals_field_target()} (${currency})`}
            onChange={(amount) => update({ amount })}
            placeholder="0"
            value={draft.amount}
          />
          <TargetDateRows
            onChange={(targetDate) => update({ targetDate })}
            today={today}
            value={draft.targetDate}
          />
        </FormSection>
        <FormSegmented
          label={m.goals_field_follows()}
          onChange={(follows) => update({ follows })}
          segments={[
            { label: m.goals_follows_accounts(), value: "accounts" },
            { label: m.goals_follows_category(), value: "category" },
          ]}
          value={draft.follows}
        />
        <FollowedSection
          draft={draft}
          isMissing={isSubmitted && problems.has("accounts")}
          onChange={update}
        />
        {edited ? (
          <FormSection>
            <FormRow
              label={m.goals_delete()}
              onPress={
                isBusy
                  ? undefined
                  : () => confirmDeletion(edited.name, () => remove(edited.id))
              }
              tone="destructive"
            />
          </FormSection>
        ) : null}
      </Form>
    </>
  );
};
