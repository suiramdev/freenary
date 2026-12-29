import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Card, Skeleton } from "@/shared/ui";

const styles = StyleSheet.create({
  bars: { gap: 14, paddingVertical: 4 },
  cards: { gap: 16, paddingTop: 8 },
});

const SkeletonCard = ({ hasChart = false }: { hasChart?: boolean }) => (
  <Card>
    <View style={styles.bars}>
      <Skeleton height={16} width={90} />
      <Skeleton height={26} width={170} />
      <Skeleton height={8} />
      {hasChart ? <Skeleton height={80} /> : null}
    </View>
  </Card>
);

export const HomeSkeleton = () => (
  <View
    accessibilityLabel={m.home_accounts_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.cards}
  >
    <SkeletonCard />
    <SkeletonCard hasChart />
  </View>
);
