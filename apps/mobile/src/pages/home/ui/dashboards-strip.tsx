import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { DashboardCard, dashboardsQueryOptions } from "@/entities/dashboard";
import { m } from "@/paraglide/messages.js";
import { RADIUS, useColors } from "@/shared/theme";
import { SectionHeader, Skeleton, Text } from "@/shared/ui";
import { WidgetBody, widgetQuery } from "@/widgets/dashboard";

const CARD_WIDTH = 168;
const CARD_HEIGHT = 156;
const SKELETONS = ["first", "second", "third"] as const;

const styles = StyleSheet.create({
  card: { width: CARD_WIDTH },
  cards: { gap: 12, paddingHorizontal: 16 },
  first: {
    alignItems: "center",
    borderRadius: RADIUS.group,
    borderStyle: "dashed",
    borderWidth: 1,
    justifyContent: "center",
    minHeight: CARD_HEIGHT,
    padding: 16,
    width: CARD_WIDTH,
  },
  firstLabel: { textAlign: "center" },
  loading: { flexDirection: "row", gap: 12, overflow: "hidden" },
  pressed: { opacity: 0.6 },
  section: { gap: 10, paddingTop: 10 },
  strip: { marginHorizontal: -16 },
});

const DashboardsLoading = () => (
  <View
    accessibilityLabel={m.dashboards_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.loading}
  >
    {SKELETONS.map((name) => (
      <Skeleton
        height={CARD_HEIGHT}
        key={name}
        radius={RADIUS.group}
        width={CARD_WIDTH}
      />
    ))}
  </View>
);

export const DashboardsStrip = ({ today }: { today: Temporal.PlainDate }) => {
  const router = useRouter();
  const colors = useColors();
  const query = useQuery({
    ...dashboardsQueryOptions(),
    meta: { errorShownInline: true },
  });

  const askForDashboard = () =>
    router.navigate({
      params: { draft: m.dashboards_new_prompt() },
      pathname: "/ask",
    });

  return (
    <View style={styles.section}>
      <SectionHeader
        action={{ label: m.home_dashboards_new(), onPress: askForDashboard }}
        title={m.nav_dashboards()}
      />
      {query.isPending ? (
        <DashboardsLoading />
      ) : (
        <WidgetBody
          errorMessage={m.mobile_home_dashboards_error()}
          loadingHeight={CARD_HEIGHT}
          loadingLabel={m.dashboards_loading()}
          query={widgetQuery(query)}
        >
          {({ dashboards }) => (
            <ScrollView
              contentContainerStyle={styles.cards}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.strip}
            >
              {dashboards.map((dashboard) => (
                <DashboardCard
                  dashboard={dashboard}
                  key={dashboard.id}
                  style={styles.card}
                  today={today}
                />
              ))}
              {dashboards.length === 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={askForDashboard}
                  style={({ pressed }) => [
                    styles.first,
                    { borderColor: colors.mutedForeground },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text size="callout" style={styles.firstLabel} tone="muted">
                    {m.home_dashboards_first()}
                  </Text>
                </Pressable>
              ) : null}
            </ScrollView>
          )}
        </WidgetBody>
      )}
    </View>
  );
};
