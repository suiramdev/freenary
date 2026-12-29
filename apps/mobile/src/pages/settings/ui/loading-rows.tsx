import { StyleSheet, View } from "react-native";

import { useColors, RADIUS } from "@/shared/theme";
import { Skeleton } from "@/shared/ui";

const styles = StyleSheet.create({
  row: { justifyContent: "center", minHeight: 52, paddingHorizontal: 16 },
  rows: { borderRadius: RADIUS.group },
});

const LINE_HEIGHT = 16;
const WIDTHS = ["52%", "38%", "46%"] as const;

export const LoadingRows = ({ label }: { label: string }) => {
  const colors = useColors();

  return (
    <View
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      accessible
      style={[styles.rows, { backgroundColor: colors.nativeGroup }]}
    >
      {WIDTHS.map((width) => (
        <View key={width} style={styles.row}>
          <Skeleton height={LINE_HEIGHT} width={width} />
        </View>
      ))}
    </View>
  );
};
