import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { dismissToast, toastStore } from "@/shared/lib/toast";
import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import { LinkAction } from "./surface";
import { Text } from "./text";

const VISIBLE_MS = 5000;

const styles = StyleSheet.create({
  text: { flex: 1 },
  toast: {
    alignItems: "center",
    borderRadius: 20,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
    flexDirection: "row",
    gap: 10,
    left: 16,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
    position: "absolute",
    right: 16,
  },
});

const AboveSheets = ({ children }: { children: ReactNode }) =>
  Platform.OS === "ios" ? (
    <FullWindowOverlay>{children}</FullWindowOverlay>
  ) : (
    children
  );

export const ToastView = () => {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(toastStore.subscribe, toastStore.get);
  const id = toast?.id;

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    const timer = setTimeout(dismissToast, VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [id]);

  if (toast === null) {
    return null;
  }

  const { action, text, tone } = toast;
  const mark = {
    error: { color: colors.destructive, name: "circle-alert" },
    info: { color: colors.mutedForeground, name: "info" },
    success: { color: colors.success, name: "circle-check" },
  } as const;

  return (
    <AboveSheets>
      <Animated.View
        accessibilityLiveRegion="polite"
        entering={FadeInUp.duration(200)}
        exiting={FadeOutUp.duration(150)}
        key={id}
        style={[
          styles.toast,
          { backgroundColor: colors.nativeGroup, top: insets.top + 8 },
        ]}
      >
        <Icon color={mark[tone].color} name={mark[tone].name} size={20} />
        <Pressable
          accessibilityRole="alert"
          onPress={dismissToast}
          style={styles.text}
        >
          <Text size="callout">{text}</Text>
        </Pressable>
        {action ? (
          <LinkAction
            label={action.label}
            onPress={() => {
              dismissToast();
              action.onPress();
            }}
          />
        ) : null}
      </Animated.View>
    </AboveSheets>
  );
};
