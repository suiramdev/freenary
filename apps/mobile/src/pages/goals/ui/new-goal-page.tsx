import { m } from "@/paraglide/messages.js";
import { SheetHeader } from "@/shared/ui";

import { useGoals } from "../model/use-goals";
import { GoalForm } from "./goal-form";
import { GoalsError } from "./goals-error";

export const NewGoalPage = () => {
  const goals = useGoals();

  if (goals.data) {
    return <GoalForm currency={goals.data.currency} edited={null} />;
  }

  return (
    <>
      <SheetHeader title={m.goals_new_title()} />
      <GoalsError goals={goals} />
    </>
  );
};
