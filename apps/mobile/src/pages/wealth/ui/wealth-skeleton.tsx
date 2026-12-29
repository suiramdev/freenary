import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RowGroup, Skeleton } from "@/shared/ui";

const GROUPS = [["34%", "44%", "40%", "36%", "47%"], ["33%"]] as const;

const styles = StyleSheet.create({
  group: { gap: 14 },
  names: { flex: 1, gap: 7 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 16,
  },
});

export const WealthSkeleton = () =>
  GROUPS.map((widths) => (
    <View
      accessibilityLabel={m.home_accounts_loading()}
      accessible
      key={widths[0]}
      style={styles.group}
    >
      <Skeleton height={14} style={{ marginLeft: 16 }} width={130} />
      <RowGroup>
        {widths.map((width) => (
          <View key={width} style={styles.row}>
            <View style={styles.names}>
              <Skeleton height={14} width={width} />
              <Skeleton height={11} width={84} />
            </View>
            <Skeleton height={14} width={76} />
          </View>
        ))}
      </RowGroup>
    </View>
  ));
