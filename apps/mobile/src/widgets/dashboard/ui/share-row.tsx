import { StyleSheet, View } from "react-native";

import { ProgressBar, Text } from "@/shared/ui";
import type { TextTone } from "@/shared/ui";

import { useIsLargeText } from "../model/use-is-large-text";

const styles = StyleSheet.create({
  amounts: { alignItems: "baseline", flexDirection: "row", gap: 8 },
  line: {
    alignItems: "baseline",
    columnGap: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: { flexGrow: 1, flexShrink: 1 },
  row: { gap: 6, paddingVertical: 7 },
  stacked: { alignItems: "flex-start", flexDirection: "column" },
  stackedName: { flexGrow: 0 },
});

export const ShareRow = ({
  amount,
  amountTone = "default",
  color,
  isOver = false,
  name,
  percent,
  share,
}: {
  amount: string;
  amountTone?: TextTone;
  color: string;
  isOver?: boolean;
  name: string;
  percent: number;
  share: string;
}) => {
  const isStacked = useIsLargeText();

  return (
    <View style={styles.row}>
      <View style={[styles.line, isStacked && styles.stacked]}>
        <Text style={[styles.name, isStacked && styles.stackedName]}>
          {name}
        </Text>
        <View style={styles.amounts}>
          <Text size="footnote" tabular tone="muted">
            {share}
          </Text>
          <Text tabular tone={amountTone} weight="medium">
            {amount}
          </Text>
        </View>
      </View>
      <ProgressBar color={color} isOver={isOver} percent={percent} />
    </View>
  );
};
