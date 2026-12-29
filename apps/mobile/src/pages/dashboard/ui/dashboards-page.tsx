import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

import { DashboardCard, dashboardsQueryOptions } from "@/entities/dashboard";
import type { DashboardSummary } from "@/entities/dashboard";
import { m } from "@/paraglide/messages.js";
import {
  Banner,
  Button,
  Segmented,
  SheetHeader,
  Skeleton,
  Text,
} from "@/shared/ui";
import { useToday } from "@/widgets/dashboard";

const SKELETONS = ["first", "second"] as const;
const CARD_HEIGHT = 156;

const styles = StyleSheet.create({
  card: { flexBasis: "46%", flexGrow: 1 },
  content: { gap: 20, paddingBottom: 32, paddingHorizontal: 16, paddingTop: 8 },
  empty: { alignItems: "center", gap: 6, paddingVertical: 28 },
  emptyText: { textAlign: "center" },
  filler: { flexBasis: "46%", flexGrow: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
});

const DashboardGrid = ({
  dashboards,
}: {
  dashboards: readonly DashboardSummary[];
}) => {
  const router = useRouter();
  const today = useToday();

  if (dashboards.length === 0) {
    return (
      <View style={styles.empty}>
        <Text size="headline" weight="semibold">
          {m.mobile_dashboard_empty_title()}
        </Text>
        <Text style={styles.emptyText} tone="muted">
          {m.mobile_dashboard_empty_text()}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {dashboards.map((dashboard) => (
        <DashboardCard
          dashboard={dashboard}
          key={dashboard.id}
          onPress={() => {
            router.back();
            router.push({
              params: { id: dashboard.id },
              pathname: "/dashboard/[id]",
            });
          }}
          style={styles.card}
          today={today}
        />
      ))}
      {dashboards.length % 2 === 1 ? <View style={styles.filler} /> : null}
    </View>
  );
};

export const DashboardsPage = () => {
  const router = useRouter();
  const {
    data: saved,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    ...dashboardsQueryOptions(),
    meta: { errorShownInline: true },
  });

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <SheetHeader title={m.ask_history_label()} />
      <Segmented
        label={m.ask_history_label()}
        onChange={(tab) => {
          if (tab === "chats") {
            router.replace("/chats");
          }
        }}
        segments={[
          { label: m.ask_tab_chats(), value: "chats" },
          { label: m.ask_tab_dashboards(), value: "dashboards" },
        ]}
        value="dashboards"
      />
      {saved ? <DashboardGrid dashboards={saved.dashboards} /> : null}
      {saved || isError ? null : (
        <View
          accessibilityLabel={m.dashboards_loading()}
          accessibilityState={{ busy: true }}
          accessible
          style={styles.grid}
        >
          {SKELETONS.map((name) => (
            <Skeleton
              height={CARD_HEIGHT}
              key={name}
              radius={22}
              style={styles.card}
            />
          ))}
        </View>
      )}
      {isError && !saved ? (
        <Banner
          action={{
            label: m.home_retry(),
            loading: isFetching,
            onPress: () => {
              void refetch();
            },
          }}
          title={m.mobile_dashboard_loading_error()}
          tone="error"
        />
      ) : null}
      <Button
        label={m.mobile_dashboard_new()}
        onPress={() => {
          router.dismissTo({
            params: { draft: m.dashboards_new_prompt() },
            pathname: "/ask",
          });
        }}
      />
    </ScrollView>
  );
};
