import { availableToSpend } from "@freenary/app-model/dashboard-finance";
import { budgetTotalsOf } from "@freenary/app-model/home-hero";
import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { useBudgetMonth } from "@/entities/budget";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { Money, Skeleton, Text } from "@/shared/ui";
import { useMonthBudget, useRecurring } from "@/widgets/dashboard";

import { HeroSlide } from "./hero-slide";

const styles = StyleSheet.create({ skeleton: { marginVertical: 9 } });

export const AvailableSlide = ({ today }: { today: Temporal.PlainDate }) => {
  const router = useRouter();
  const { isKnown, rule } = useBudgetMonth();
  const { query: budget } = useMonthBudget(today);
  const recurring = useRecurring();
  const available =
    recurring.data && isKnown
      ? availableToSpend(recurring.data, today, rule)
      : null;

  const hasNoBudget =
    budget.data !== undefined &&
    budgetTotalsOf(budget.data.categories) === null;

  const seeBudgets = hasNoBudget
    ? {
        label: m.home_hero_set_budget(),
        onPress: () => router.push("/budget/edit"),
      }
    : {
        label: m.home_hero_see_budgets(),
        onPress: () => router.push("/budget"),
      };

  if (recurring.isError) {
    return (
      <HeroSlide
        action={{
          isBusy: recurring.isRetrying,
          label: m.home_retry(),
          onPress: recurring.handleRetry,
        }}
        label={m.home_hero_available()}
        note={m.home_available_error()}
      >
        {null}
      </HeroSlide>
    );
  }

  if (!recurring.data || !isKnown) {
    return (
      <HeroSlide action={seeBudgets} label={m.home_hero_available()}>
        <Skeleton
          height={38}
          onHero
          radius={12}
          style={styles.skeleton}
          width={190}
        />
      </HeroSlide>
    );
  }

  if (available === null) {
    return (
      <HeroSlide action={seeBudgets} label={m.home_hero_available()}>
        <Text tone="onHero">{m.mobile_home_available_unknown()}</Text>
      </HeroSlide>
    );
  }

  return (
    <HeroSlide
      action={seeBudgets}
      label={m.home_hero_available()}
      note={m.widget_stat_available_caption({
        count: available.billCount,
        date: available.monthEnd.toLocaleString(getLocale(), {
          day: "numeric",
          month: "long",
        }),
      })}
    >
      <Money
        amountMinor={available.availableMinor}
        currency={recurring.data.currency}
        tone="onHero"
      />
    </HeroSlide>
  );
};
