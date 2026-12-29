import { m } from "@/paraglide/messages.js";
import { ListMessage } from "@/shared/ui";

import type { useGoals } from "../model/use-goals";

export const GoalsError = ({
  goals: { isFetching, isLoadingError, refetch },
}: {
  goals: ReturnType<typeof useGoals>;
}) =>
  isLoadingError ? (
    <ListMessage
      action={{
        label: m.query_error_retry(),
        loading: isFetching,
        onPress: () => {
          void refetch();
        },
      }}
      icon="circle-alert"
      title={m.goals_load_error()}
    />
  ) : null;
