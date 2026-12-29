import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Skeleton } from "@/shared/ui";

const STAT_HEIGHT = 96;
const CHART_HEIGHT = 312;
const LIST_HEIGHT = 384;
const RADIUS = 22;

const styles = StyleSheet.create({
  cell: { flex: 1 },
  row: { flexDirection: "row", gap: 12 },
  skeleton: { gap: 16 },
});

const StatPair = () => (
  <View style={styles.row}>
    <View style={styles.cell}>
      <Skeleton height={STAT_HEIGHT} radius={RADIUS} />
    </View>
    <View style={styles.cell}>
      <Skeleton height={STAT_HEIGHT} radius={RADIUS} />
    </View>
  </View>
);

export const RecurringSkeleton = () => (
  <View
    accessibilityLabel={m.budget_recurring_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.skeleton}
  >
    <StatPair />
    <StatPair />
    <Skeleton height={CHART_HEIGHT} radius={RADIUS} />
    <Skeleton height={LIST_HEIGHT} radius={RADIUS} />
  </View>
);
