import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { dashboardsQueryOptions } from "@/entities/dashboard";
import { accountQueryOptions } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, ListRow, ListScreen, ListSection, Text } from "@/shared/ui";

import { useMoreValues } from "../model/use-more-values";
import { FirstStepsSection } from "./first-steps-section";

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  search: {
    alignItems: "center",
    borderRadius: 22,
    flexDirection: "row",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
});

const SEARCH_ICON_SIZE = 18;

const SearchButton = () => {
  const router = useRouter();
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={m.mobile_more_search()}
      accessibilityRole="search"
      onPress={() => router.push("/search")}
      style={({ pressed }) => [
        styles.search,
        { backgroundColor: colors.nativeFill },
        pressed && styles.pressed,
      ]}
    >
      <Icon
        color={colors.mutedForeground}
        name="search"
        size={SEARCH_ICON_SIZE}
      />
      <Text tone="muted">{m.mobile_more_search()}</Text>
    </Pressable>
  );
};

const MoneySection = () => {
  const router = useRouter();
  const { category } = useColors();
  const values = useMoreValues();

  return (
    <ListSection hasIcons>
      <ListRow
        accessory="chevron-right"
        icon="chart-pie"
        iconColor={category.green}
        label={m.settings_tab_budget()}
        onPress={() => router.push("/budget")}
        value={values.budget}
      />
      <ListRow
        accessory="chevron-right"
        icon="repeat"
        iconColor={category.orange}
        label={m.nav_budget_recurring()}
        onPress={() => router.push("/recurring")}
        value={values.recurring}
      />
      <ListRow
        accessory="chevron-right"
        icon="target"
        iconColor={category.pink}
        label={m.nav_goals()}
        onPress={() => router.push("/goals")}
        value={values.goals}
      />
    </ListSection>
  );
};

const DashboardsSection = () => {
  const router = useRouter();
  const { category } = useColors();
  const { data: saved } = useQuery({
    ...dashboardsQueryOptions(),
    meta: { errorShownInline: true },
  });

  return (
    <ListSection hasIcons title={m.nav_dashboards()}>
      {saved?.dashboards.map(({ id, title }) => (
        <ListRow
          accessory="chevron-right"
          icon="layout-dashboard"
          iconColor={category.pink}
          key={id}
          label={title}
          onPress={() =>
            router.push({ params: { id }, pathname: "/dashboard/[id]" })
          }
        />
      ))}
      <ListRow
        label={m.nav_new_dashboard()}
        onPress={() =>
          router.navigate({
            params: { draft: m.dashboards_new_prompt() },
            pathname: "/ask",
          })
        }
        tone="tint"
      />
    </ListSection>
  );
};

export const MorePage = () => {
  const router = useRouter();
  const { category } = useColors();
  const { unread } = useMoreValues();
  const { data: account } = useQuery(accountQueryOptions());

  return (
    <>
      <Stack.Screen options={{ headerLargeTitle: true, title: m.nav_more() }} />
      <ListScreen>
        <SearchButton />
        <MoneySection />
        <DashboardsSection />
        <FirstStepsSection />
        <ListSection hasIcons>
          <ListRow
            accessory="chevron-right"
            icon="bell"
            iconColor={category.yellow}
            label={m.nav_notifications()}
            onPress={() => router.push("/notifications")}
            value={unread}
          />
          <ListRow
            accessory="chevron-right"
            icon="settings"
            iconColor={category.grey}
            label={m.nav_settings()}
            onPress={() => router.push("/settings")}
          />
        </ListSection>
        {account ? (
          <ListSection>
            <ListRow
              accessory="chevron-right"
              detail={account.email}
              icon="user"
              iconColor={category.blue}
              label={`${account.firstName} ${account.lastName}`.trim()}
              onPress={() => router.push("/settings/account")}
            />
          </ListSection>
        ) : null}
      </ListScreen>
    </>
  );
};
