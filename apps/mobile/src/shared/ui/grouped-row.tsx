import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Separator } from "./surface";

const styles = StyleSheet.create({
  first: {
    borderTopLeftRadius: RADIUS.group,
    borderTopRightRadius: RADIUS.group,
  },
  last: {
    borderBottomLeftRadius: RADIUS.group,
    borderBottomRightRadius: RADIUS.group,
  },
  row: { overflow: "hidden" },
});

export const GroupedRow = ({
  children,
  isFirst,
  isLast,
  separatorInset = 16,
}: {
  children: ReactNode;
  isFirst: boolean;
  isLast: boolean;
  separatorInset?: number;
}) => {
  const colors = useColors();

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.nativeGroup },
        isFirst && styles.first,
        isLast && styles.last,
      ]}
    >
      {children}
      {isLast ? null : <Separator inset={separatorInset} />}
    </View>
  );
};
