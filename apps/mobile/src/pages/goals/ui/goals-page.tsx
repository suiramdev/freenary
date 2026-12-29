import { numberFormat } from "@freenary/domain/number-format";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { GoalRow } from "@/entities/savings-goal";
import type { SavingsGoals } from "@/entities/savings-goal";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { useColors } from "@/shared/theme";
import { Card, EmptyState, OfflineBanner, Skeleton } from "@/shared/ui";

import { useGoals } from "../model/use-goals";
import { GoalsError } from "./goals-error";
import { GoalsHeader } from "./goals-header";

const EXAMPLE_TARGET = 2000;
const CARD_HEIGHT = 130;

const exampleTarget = (currency: string): string =>
  numberFormat(getLocale(), {
    currency,
    maximumFractionDigits: 0,
    style: "currency",
  }).format(EXAMPLE_TARGET);

const styles = StyleSheet.create({
  card: { paddingTop: 20 },
  content: { gap: 14, padding: 16, paddingBottom: 48, paddingTop: 12 },
  pressed: { opacity: 0.6 },
  skeleton: { gap: 14 },
});

const GoalCards = ({ goals: { currency, goals } }: { goals: SavingsGoals }) => {
  const router = useRouter();

  if (goals.length === 0) {
    return (
      <EmptyState
        action={{
          label: m.goals_new(),
          onPress: () => router.push("/goals/new"),
        }}
        text={m.mobile_goals_empty({
          amount: exampleTarget(currency),
        })}
        title={m.goals_empty_title()}
      />
    );
  }

  return goals.map((goal) => (
    <Pressable
      accessibilityHint={m.goals_edit_title()}
      accessibilityRole="button"
      key={goal.id}
      onPress={() =>
        router.push({ params: { id: goal.id }, pathname: "/goals/[id]" })
      }
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <GoalRow currency={currency} goal={goal} />
      </Card>
    </Pressable>
  ));
};

export const GoalsPage = () => {
  const colors = useColors();
  const goals = useGoals();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    await goals.refetch();
    setIsRefreshing(false);
  };

  return (
    <>
      <GoalsHeader />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refresh();
            }}
            refreshing={isRefreshing}
            tintColor={colors.mutedForeground}
          />
        }
        style={{ backgroundColor: colors.nativeGround }}
      >
        <OfflineBanner loadedAt={goals.dataUpdatedAt} />
        {goals.isPending ? (
          <View accessibilityState={{ busy: true }} style={styles.skeleton}>
            <Skeleton height={CARD_HEIGHT} radius={22} />
            <Skeleton height={CARD_HEIGHT} radius={22} />
          </View>
        ) : null}
        <GoalsError goals={goals} />
        {goals.data ? <GoalCards goals={goals.data} /> : null}
      </ScrollView>
    </>
  );
};
