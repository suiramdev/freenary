import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Skeleton } from "@/shared/ui";

const styles = StyleSheet.create({
  skeleton: { gap: 18 },
  summary: { gap: 12, paddingHorizontal: 4 },
});

export const BudgetSkeleton = () => (
  <View
    accessibilityLabel={m.mobile_budget_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.skeleton}
  >
    <View style={styles.summary}>
      <Skeleton height={44} width="55%" />
      <Skeleton height={16} width="70%" />
      <Skeleton height={6} />
    </View>
    <Skeleton height={360} radius={22} />
  </View>
);
