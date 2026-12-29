import { todayLocal } from "@freenary/app-model/calendar-day";
import { localDayOfDate } from "@freenary/app-model/date-boundary";
import { recentDateLabel } from "@freenary/app-model/recent-date";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { getLocale } from "@/paraglide/runtime.js";
import { RADIUS, useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

import type { DashboardSummary } from "../api/dashboard-queries";
import { DashboardThumbnail } from "./dashboard-thumbnail";

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.group,
    gap: 9,
    paddingBottom: 12,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  names: { paddingHorizontal: 4 },
  pressed: { opacity: 0.6 },
});

export const DashboardCard = ({
  dashboard,
  onPress,
  style,
  today = todayLocal(),
}: {
  dashboard: DashboardSummary;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  today?: Temporal.PlainDate;
}) => {
  const colors = useColors();
  const router = useRouter();
  const changed = recentDateLabel(
    localDayOfDate(dashboard.updatedAt),
    today,
    getLocale()
  );

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        params: { id: dashboard.id },
        pathname: "/dashboard/[id]",
      });
    }
  };

  return (
    <Pressable
      accessibilityLabel={`${dashboard.title}, ${changed}`}
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.nativeGroup },
        pressed && styles.pressed,
        style,
      ]}
    >
      <DashboardThumbnail widgetTypes={dashboard.widgetTypes} />
      <View style={styles.names}>
        <Text numberOfLines={1} size="callout" weight="semibold">
          {dashboard.title}
        </Text>
        <Text numberOfLines={1} size="footnote" tone="muted">
          {changed}
        </Text>
      </View>
    </Pressable>
  );
};
