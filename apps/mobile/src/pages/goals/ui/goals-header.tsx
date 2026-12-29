import { Stack, useRouter } from "expo-router";
import { Platform, Pressable, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
});

const NewGoalButton = () => {
  const colors = useColors();
  const router = useRouter();

  return (
    <Pressable
      accessibilityLabel={m.goals_new()}
      accessibilityRole="button"
      onPress={() => router.push("/goals/new")}
      style={styles.button}
    >
      <Icon color={colors.foreground} name="plus" />
    </Pressable>
  );
};

const renderNewGoal = () => <NewGoalButton />;

export const GoalsHeader = () => {
  const colors = useColors();
  const router = useRouter();

  return (
    <Stack.Screen
      options={{
        title: m.nav_goals(),
        ...(Platform.OS === "ios"
          ? {
              unstable_headerRightItems: () => [
                {
                  accessibilityLabel: m.goals_new(),
                  icon: { name: "plus" as const, type: "sfSymbol" as const },
                  label: m.goals_new(),
                  onPress: () => router.push("/goals/new"),
                  tintColor: colors.foreground,
                  type: "button" as const,
                },
              ],
            }
          : { headerRight: renderNewGoal }),
      }}
    />
  );
};
