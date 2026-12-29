import type { ToolStatus } from "@freenary/app-model/assistant-execution";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";
import { Icon, Spinner, Text } from "@/shared/ui";

import { formatDuration } from "../lib/format-duration";

const styles = StyleSheet.create({
  icon: {
    alignItems: "center",
    height: 20,
    justifyContent: "center",
    width: 20,
  },
  label: { flex: 1 },
  row: { alignItems: "center", flexDirection: "row", gap: 9, minHeight: 32 },
});

const ICON_SIZE = 18;

export const StepIcon = ({
  isQuiet = false,
  status,
}: {
  isQuiet?: boolean;
  status: ToolStatus;
}) => {
  const colors = useColors();
  const muted = colors.mutedForeground;
  const done = isQuiet ? muted : colors.success;
  const running = <Spinner color={colors.foreground} />;

  return (
    <View style={styles.icon}>
      {
        {
          cancelled: <Icon color={muted} name="circle-x" size={ICON_SIZE} />,
          completed: <Icon color={done} name="circle-check" size={ICON_SIZE} />,
          failed: (
            <Icon color={colors.destructive} name="circle-x" size={ICON_SIZE} />
          ),
          preparing: running,
          running,
        }[status]
      }
    </View>
  );
};

export const ProgressRow = ({
  durationMs,
  label,
  status,
}: {
  durationMs?: number;
  label: string;
  status: ToolStatus;
}) => {
  const isRunning = status === "running" || status === "preparing";

  return (
    <View
      accessibilityState={{ busy: isRunning }}
      accessible
      style={styles.row}
    >
      <StepIcon status={status} />
      <Text
        size="callout"
        style={styles.label}
        tone={isRunning ? "default" : "muted"}
      >
        {label}
      </Text>
      {durationMs === undefined ? null : (
        <Text size="footnote" tabular tone="muted">
          {formatDuration(durationMs)}
        </Text>
      )}
    </View>
  );
};
