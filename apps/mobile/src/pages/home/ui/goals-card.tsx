import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { GoalRow, savingsGoalsQueryOptions } from "@/entities/savings-goal";
import { m } from "@/paraglide/messages.js";
import { Card } from "@/shared/ui";
import { WidgetBody, WidgetNote, widgetQuery } from "@/widgets/dashboard";

const GOALS_SHOWN = 4;
const LOADING_HEIGHT = 90;

const styles = StyleSheet.create({ goals: { gap: 18 } });

export const GoalsCard = ({ today }: { today: Temporal.PlainDate }) => {
  const router = useRouter();
  const goalsQuery = widgetQuery(useQuery(savingsGoalsQueryOptions(today)));

  return (
    <Card
      action={{ label: m.home_see_all(), onPress: () => router.push("/goals") }}
      title={m.nav_goals()}
    >
      <WidgetBody
        errorMessage={m.home_goals_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_goals_loading()}
        query={goalsQuery}
      >
        {({ currency, goals }) =>
          goals.length === 0 ? (
            <WidgetNote
              action={{
                label: m.home_goals_create(),
                onPress: () => router.push("/goals/new"),
              }}
            >
              {m.home_goals_empty()}
            </WidgetNote>
          ) : (
            <View style={styles.goals}>
              {goals.slice(0, GOALS_SHOWN).map((goal) => (
                <GoalRow currency={currency} goal={goal} key={goal.id} />
              ))}
            </View>
          )
        }
      </WidgetBody>
    </Card>
  );
};
