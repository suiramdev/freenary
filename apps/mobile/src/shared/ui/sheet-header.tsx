import { Stack, useRouter } from "expo-router";
import { Platform, Pressable, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  disabled: { opacity: 0.4 },
});

const SYMBOLS = { check: "checkmark", x: "xmark" } as const;

interface SheetButton {
  icon: IconName & keyof typeof SYMBOLS;
  isDisabled?: boolean;
  isProminent?: boolean;
  label: string;
  onPress: () => void;
}

const HeaderButton = ({
  icon,
  isDisabled = false,
  isProminent = false,
  label,
  onPress,
}: SheetButton) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={[styles.button, isDisabled && styles.disabled]}
    >
      <Icon
        color={isProminent ? colors.nativeTint : colors.foreground}
        name={icon}
      />
    </Pressable>
  );
};

const headerButton = (button: SheetButton) => {
  const renderHeaderButton = () => <HeaderButton {...button} />;

  return renderHeaderButton;
};

export const SheetHeader = ({
  onClose,
  submit,
  title,
}: {
  onClose?: () => void;
  submit?: { isDisabled?: boolean; label: string; onPress: () => void };
  title: string;
}) => {
  const router = useRouter();
  const colors = useColors();
  const close: SheetButton = {
    icon: "x",
    label: m.mobile_sheet_close(),
    onPress:
      onClose ??
      (() => (router.canGoBack() ? router.back() : router.replace("/"))),
  };

  const confirm: SheetButton | null = submit
    ? { ...submit, icon: "check", isProminent: true }
    : null;

  const nativeButton = ({
    icon,
    isDisabled,
    isProminent = false,
    label,
    onPress,
  }: SheetButton) => ({
    accessibilityLabel: label,
    disabled: isDisabled,
    icon: { name: SYMBOLS[icon], type: "sfSymbol" as const },
    label,
    onPress,
    tintColor: isProminent ? colors.nativeTint : colors.foreground,
    type: "button" as const,
    variant: isProminent ? ("prominent" as const) : ("plain" as const),
  });

  return (
    <Stack.Screen
      options={{
        headerStyle: { backgroundColor: colors.nativeGround },
        title,
        ...(Platform.OS === "ios"
          ? {
              unstable_headerLeftItems: () => [nativeButton(close)],
              unstable_headerRightItems: () =>
                confirm ? [nativeButton(confirm)] : [],
            }
          : {
              headerLeft: headerButton(close),
              headerRight: confirm ? headerButton(confirm) : undefined,
            }),
      }}
    />
  );
};
