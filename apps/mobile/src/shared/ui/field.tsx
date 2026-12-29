import { useState } from "react";
import type { ComponentRef, Ref } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RADIUS, useColors } from "@/shared/theme";

import { Icon } from "./icon";
import { FONT_FAMILY, Text } from "./text";

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    borderRadius: RADIUS.control,
    flexDirection: "row",
    minHeight: 50,
    paddingLeft: 16,
  },
  field: { gap: 7 },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 48,
    paddingRight: 16,
    paddingVertical: 0,
  },
  reveal: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    width: 48,
  },
});

const DISABLED_OPACITY = 0.55;

export interface FieldProps extends Omit<TextInputProps, "ref"> {
  disabled?: boolean;
  error?: string;
  hint?: string;
  label: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  secure?: boolean;
}

export const Field = ({
  disabled = false,
  error,
  hint,
  label,
  onBlur,
  onFocus,
  secure = false,
  style,
  ...props
}: FieldProps) => {
  const colors = useColors();
  const [isFocused, setIsFocused] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const focusRing = isFocused
    ? { borderColor: colors.foreground, borderWidth: 2 }
    : { borderColor: colors.border, borderWidth: 1 };

  const ring = error
    ? { borderColor: colors.destructive, borderWidth: 1.5 }
    : focusRing;

  const note = error ?? hint;

  return (
    <View style={[styles.field, disabled && { opacity: DISABLED_OPACITY }]}>
      <Text accessible={false} size="small" weight="medium">
        {label}
      </Text>
      <View style={[styles.box, { backgroundColor: colors.nativeGroup }, ring]}>
        <TextInput
          accessibilityHint={note}
          accessibilityLabel={label}
          cursorColor={colors.nativeTint}
          editable={!disabled}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry={secure && !isRevealed}
          selectionColor={colors.nativeTint}
          style={[styles.input, { color: colors.foreground }, style]}
          {...props}
        />
        {secure ? (
          <Pressable
            accessibilityLabel={
              isRevealed ? m.mobile_password_hide() : m.mobile_password_show()
            }
            accessibilityRole="button"
            onPress={() => setIsRevealed((shown) => !shown)}
            style={styles.reveal}
          >
            <Icon
              color={colors.mutedForeground}
              name={isRevealed ? "eye-off" : "eye"}
              size={20}
            />
          </Pressable>
        ) : null}
      </View>
      {note ? (
        <Text
          accessibilityLiveRegion={error ? "polite" : "none"}
          size="footnote"
          tone={error ? "destructive" : "muted"}
        >
          {note}
        </Text>
      ) : null}
    </View>
  );
};
