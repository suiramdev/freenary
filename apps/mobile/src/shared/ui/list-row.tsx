import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { Spinner } from "./spinner";
import { Text } from "./text";
import type { TextTone } from "./text";

const styles = StyleSheet.create({
  label: { flexShrink: 0, maxWidth: "64%" },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  shortValue: { flexShrink: 0, textAlign: "right" },
  value: { flex: 1, textAlign: "right" },
  wide: { flex: 1 },
});

const GLYPH_SIZE = 22;
const ACCESSORY_SIZE = 18;
const SHORT_VALUE_LENGTH = 16;
const TINTED: ReadonlySet<IconName> = new Set(["check", "copy"]);

export const ListRow = ({
  accessory,
  children,
  detail,
  icon,
  iconColor,
  isBusy = false,
  label,
  leading,
  onPress,
  testID,
  tone = "default",
  value,
}: {
  accessory?: IconName;
  children?: ReactNode;
  detail?: string;
  icon?: IconName;
  iconColor?: string;
  isBusy?: boolean;
  label: string;
  leading?: ReactNode;
  onPress?: () => void;
  testID?: string;
  tone?: TextTone;
  value?: string;
}) => {
  const colors = useColors();
  const isLongValue = value !== undefined && value.length > SHORT_VALUE_LENGTH;

  const content = (
    <>
      {icon ? (
        <Icon
          color={iconColor ?? colors.mutedForeground}
          filled={iconColor !== undefined}
          name={icon}
          size={GLYPH_SIZE}
        />
      ) : (
        leading
      )}
      <View style={isLongValue ? styles.label : styles.wide}>
        <Text tone={tone}>{label}</Text>
        {detail ? (
          <Text size="footnote" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text
          style={isLongValue ? styles.value : styles.shortValue}
          tabular
          tone="muted"
        >
          {value}
        </Text>
      ) : null}
      {children}
      {accessory && !isBusy ? (
        <Icon
          color={
            TINTED.has(accessory) ? colors.nativeTint : colors.mutedForeground
          }
          name={accessory}
          size={ACCESSORY_SIZE}
        />
      ) : null}
      {isBusy ? <Spinner color={colors.mutedForeground} /> : null}
    </>
  );

  if (onPress === undefined) {
    return (
      <View style={styles.row} testID={testID}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityLabel={[label, value, detail].filter(Boolean).join(", ")}
      accessibilityRole="button"
      accessibilityState={{ busy: isBusy, disabled: isBusy }}
      disabled={isBusy}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      {content}
    </Pressable>
  );
};
