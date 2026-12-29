import type { SavedDashboard } from "@freenary/app-model/saved-dashboards";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RADIUS, useColors, withAlpha } from "@/shared/theme";
import { Button, Icon, Text } from "@/shared/ui";

const WASH = 0.12;

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    borderRadius: RADIUS.group,
    flexDirection: "row",
    gap: 14,
    padding: 12,
  },
  icon: {
    alignItems: "center",
    borderRadius: 12,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  text: { flex: 1 },
});

export const DashboardLink = ({ dashboard }: { dashboard: SavedDashboard }) => {
  const colors = useColors();
  const router = useRouter();

  return (
    <View style={[styles.card, { backgroundColor: colors.nativeGroup }]}>
      <View
        style={[
          styles.icon,
          { backgroundColor: withAlpha(colors.nativeTint, WASH) },
        ]}
      >
        <Icon
          color={colors.nativeTint}
          filled
          name="layout-dashboard"
          size={24}
        />
      </View>
      <View style={styles.text}>
        <Text size="small" tone="muted">
          {dashboard.created
            ? m.ask_dashboard_created()
            : m.ask_dashboard_updated()}
        </Text>
        <Text size="headline" weight="semibold">
          {dashboard.title}
        </Text>
      </View>
      <Button
        label={m.ask_dashboard_open()}
        onPress={() =>
          router.push({
            params: { id: dashboard.dashboardId },
            pathname: "/dashboard/[id]",
          })
        }
        size="compact"
      />
    </View>
  );
};
