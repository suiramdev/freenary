import { MAX_QUESTION_CHARS } from "@freenary/domain/assistant-turn";
import type { ComponentRef, Ref } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { useColors } from "@/shared/theme";

import { Icon } from "./icon";
import { FONT_FAMILY, Text } from "./text";

const COUNTER_FROM_CHARS = MAX_QUESTION_CHARS * 0.9;
const MAX_INPUT_HEIGHT = 150;
const DISABLED_OPACITY = 0.6;
const PRESSED_OPACITY = 0.7;

const styles = StyleSheet.create({
  box: {
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: "0 8px 24px -14px rgba(0, 0, 0, 0.25)",
    paddingBottom: 8,
    paddingLeft: 16,
    paddingRight: 8,
    paddingTop: 12,
  },
  disabled: { opacity: DISABLED_OPACITY },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  input: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: MAX_INPUT_HEIGHT,
    minHeight: 24,
    paddingBottom: 0,
    paddingRight: 8,
    paddingTop: 0,
    textAlignVertical: "top",
  },
  model: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 6,
    minHeight: 44,
  },
  modelLabel: { flexShrink: 1 },
  pressed: { opacity: PRESSED_OPACITY },
  send: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  spacer: { flex: 1 },
});

export interface ComposerModel {
  label: string;
  onPress: () => void;
}

const ModelButton = ({
  disabled,
  label,
  onPress,
}: ComposerModel & { disabled: boolean }) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={`${m.assistant_model_label()}, ${label}`}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.model, pressed && styles.pressed]}
      testID="composer-model"
    >
      <Icon color={colors.mutedForeground} name="bot" size={18} />
      <Text
        numberOfLines={1}
        size="small"
        style={styles.modelLabel}
        tone="muted"
      >
        {label}
      </Text>
      <Icon color={colors.mutedForeground} name="chevrons-up-down" size={14} />
    </Pressable>
  );
};

const SendButton = ({
  canSend,
  onPress,
}: {
  canSend: boolean;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={m.assistant_send()}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canSend }}
      disabled={!canSend}
      onPress={onPress}
      style={({ pressed }) => [
        styles.send,
        {
          backgroundColor: canSend ? colors.foreground : colors.nativeFill,
        },
        pressed && styles.pressed,
      ]}
      testID="composer-send"
    >
      <Icon
        color={canSend ? colors.background : colors.mutedForeground}
        name="arrow-up"
        size={20}
      />
    </Pressable>
  );
};

const StopButton = ({ onPress }: { onPress: () => void }) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={m.assistant_stop()}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.send,
        { backgroundColor: colors.foreground },
        pressed && styles.pressed,
      ]}
      testID="composer-stop"
    >
      <Icon color={colors.background} filled name="square" size={15} />
    </Pressable>
  );
};

export const Composer = ({
  disabled = false,
  isStreaming = false,
  model,
  onActiveChange,
  onChange,
  onSend,
  onStop,
  placeholder,
  ref,
  value,
}: {
  disabled?: boolean;
  isStreaming?: boolean;
  model?: ComposerModel;
  onActiveChange?: (isActive: boolean) => void;
  onChange: (value: string) => void;
  onSend: (question: string) => void;
  onStop?: () => void;
  placeholder: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  value: string;
}) => {
  const colors = useColors();
  const question = value.trim();

  return (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.nativeGroup, borderColor: colors.border },
        disabled && styles.disabled,
      ]}
    >
      <TextInput
        accessibilityLabel={placeholder}
        cursorColor={colors.nativeTint}
        maxLength={MAX_QUESTION_CHARS}
        multiline
        onBlur={() => onActiveChange?.(question.length > 0)}
        onChangeText={onChange}
        onFocus={() => onActiveChange?.(true)}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        ref={ref}
        selectionColor={colors.nativeTint}
        style={[styles.input, { color: colors.foreground }]}
        testID="composer-input"
        value={value}
      />
      <View style={styles.footer}>
        {model ? <ModelButton {...model} disabled={isStreaming} /> : null}
        <View style={styles.spacer} />
        {value.length >= COUNTER_FROM_CHARS ? (
          <Text size="footnote" tabular tone="muted">
            {m.assistant_question_length({
              count: value.length.toLocaleString(getLocale()),
              max: MAX_QUESTION_CHARS.toLocaleString(getLocale()),
            })}
          </Text>
        ) : null}
        {isStreaming && onStop ? (
          <StopButton onPress={onStop} />
        ) : (
          <SendButton
            canSend={question.length > 0 && !(disabled || isStreaming)}
            onPress={() => onSend(question)}
          />
        )}
      </View>
    </View>
  );
};
