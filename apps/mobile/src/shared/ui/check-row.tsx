import { StyleSheet, View } from "react-native";

import { useColors, withAlpha } from "@/shared/theme";

import { Icon } from "./icon";
import { Spinner } from "./spinner";
import { Text } from "./text";

export type CheckState = "done" | "failed" | "running" | "waiting";

const styles = StyleSheet.create({
  mark: {
    alignItems: "center",
    borderRadius: 12,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 36,
  },
});

const WASH = 0.14;

export const CheckRow = ({
  label,
  state,
}: {
  label: string;
  state: CheckState;
}) => {
  const colors = useColors();

  const marks = {
    done: (
      <View
        style={[
          styles.mark,
          { backgroundColor: withAlpha(colors.success, WASH) },
        ]}
      >
        <Icon color={colors.success} name="check" size={16} />
      </View>
    ),
    failed: (
      <View
        style={[
          styles.mark,
          { backgroundColor: withAlpha(colors.destructive, WASH) },
        ]}
      >
        <Icon color={colors.destructive} name="x" size={16} />
      </View>
    ),
    running: (
      <View style={styles.mark}>
        <Spinner color={colors.foreground} />
      </View>
    ),
    waiting: (
      <View
        style={[styles.mark, { borderColor: colors.border, borderWidth: 1.5 }]}
      />
    ),
  };

  return (
    <View
      accessibilityState={{
        busy: state === "running",
        checked: state === "done",
      }}
      accessible
      style={styles.row}
    >
      {marks[state]}
      <Text tone={state === "waiting" ? "muted" : "default"}>{label}</Text>
    </View>
  );
};
