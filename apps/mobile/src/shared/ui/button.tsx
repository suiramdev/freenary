import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { Spinner } from "./spinner";
import { Text } from "./text";

export type ButtonVariant = "ghost" | "primary" | "secondary" | "tertiary";

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: RADIUS.control,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  compact: { borderRadius: 12, minHeight: 44, paddingHorizontal: 18 },
  label: { flexShrink: 1, textAlign: "center" },
});

const PRESSED_OPACITY = 0.7;
const DISABLED_OPACITY = 0.4;

export const Button = ({
  disabled = false,
  icon,
  label,
  loading = false,
  onPress,
  size = "default",
  style,
  testID,
  variant = "primary",
}: {
  disabled?: boolean;
  icon?: IconName;
  label: string;
  loading?: boolean;
  onPress: () => void;
  size?: "compact" | "default";
  style?: StyleProp<ViewStyle>;
  testID?: string;
  variant?: ButtonVariant;
}) => {
  const colors = useColors();
  const surface = {
    ghost: {},
    primary: { backgroundColor: colors.foreground },
    secondary: { backgroundColor: colors.wash },
    tertiary: { borderColor: colors.border, borderWidth: 1 },
  }[variant];

  const ink = {
    ghost: colors.mutedForeground,
    primary: colors.background,
    secondary: colors.foreground,
    tertiary: colors.foreground,
  }[variant];

  const isStrong = variant === "primary" || variant === "secondary";

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === "compact" && styles.compact,
        surface,
        (pressed || loading) && { opacity: PRESSED_OPACITY },
        disabled && { opacity: DISABLED_OPACITY },
        style,
      ]}
      testID={testID}
    >
      {loading ? <Spinner color={ink} /> : null}
      {icon && !loading ? <Icon color={ink} name={icon} size={18} /> : null}
      <View style={styles.label}>
        <Text
          size={size === "compact" ? "callout" : "body"}
          style={{ color: ink, textAlign: "center" }}
          weight={isStrong ? "semibold" : "medium"}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
};
