import * as Clipboard from "expo-clipboard";
import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { showToast } from "@/shared/lib/toast";
import { useColors } from "@/shared/theme";
import { Button, Icon } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

const styles = StyleSheet.create({
  action: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  pressed: { opacity: 0.5 },
  row: { alignItems: "center", flexDirection: "row", marginLeft: -12 },
  spacer: { flex: 1 },
});

const ActionButton = ({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => Promise<void> | void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
    >
      <Icon color={colors.mutedForeground} name={icon} size={20} />
    </Pressable>
  );
};

export const AnswerActions = ({
  onMakeDashboard,
  onRetry,
  text,
}: {
  onMakeDashboard: (() => void) | undefined;
  onRetry: (() => void) | undefined;
  text: string;
}) => (
  <View style={styles.row}>
    <ActionButton
      icon="copy"
      label={m.assistant_copy()}
      onPress={async () => {
        await Clipboard.setStringAsync(text);
        showToast({ text: m.mobile_ask_copied(), tone: "success" });
      }}
    />
    {onRetry ? (
      <ActionButton
        icon="rotate-cw"
        label={m.assistant_retry()}
        onPress={onRetry}
      />
    ) : null}
    <View style={styles.spacer} />
    {onMakeDashboard ? (
      <Button
        label={m.ask_make_dashboard()}
        onPress={onMakeDashboard}
        size="compact"
        variant="secondary"
      />
    ) : null}
  </View>
);
