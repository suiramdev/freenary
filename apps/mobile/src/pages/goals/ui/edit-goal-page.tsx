import { useLocalSearchParams } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { ListMessage, SheetHeader } from "@/shared/ui";

import { useGoals } from "../model/use-goals";
import { GoalForm } from "./goal-form";
import { GoalsError } from "./goals-error";

export const EditGoalPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const goals = useGoals();
  const edited = goals.data?.goals.find((goal) => goal.id === id);

  if (goals.data && edited) {
    return <GoalForm currency={goals.data.currency} edited={edited} />;
  }

  return (
    <>
      <SheetHeader title={m.goals_edit_title()} />
      <GoalsError goals={goals} />
      {goals.data ? (
        <ListMessage icon="target" title={m.mobile_goals_missing()} />
      ) : null}
    </>
  );
};
