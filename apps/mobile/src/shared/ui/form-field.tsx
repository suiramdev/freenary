import {
  Column,
  Row,
  Text as SystemText,
  TextInput,
  useNativeState,
} from "@expo/ui";
import { useEffect } from "react";
import { Platform } from "react-native";
import type { KeyboardTypeOptions } from "react-native";

import { useColors } from "@/shared/theme";

import { FONT_FAMILY } from "./text";

const LABEL = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };
const ERROR = { fontFamily: FONT_FAMILY.regular, fontSize: 13 };
const LABEL_GAP = 16;
const ANDROID_PADDING = { padding: 16 };

export const FormField = ({
  error,
  isDisabled = false,
  keyboardType,
  label,
  maxLength,
  onBlur,
  onChange,
  placeholder,
  value,
}: {
  error?: string | null;
  isDisabled?: boolean;
  keyboardType?: KeyboardTypeOptions;
  label: string;
  maxLength?: number;
  onBlur?: () => void;
  onChange: (value: string) => void;
  placeholder?: string;
  value: string;
}) => {
  const colors = useColors();
  const state = useNativeState(value);
  const isAndroid = Platform.OS === "android";

  useEffect(() => {
    if (state.get() !== value) {
      state.set(value);
    }
  }, [state, value]);

  const title = (
    <SystemText textStyle={{ ...LABEL, color: colors.foreground }}>
      {label}
    </SystemText>
  );

  const input = (
    <TextInput
      accessibilityLabel={label}
      cursorColor={colors.nativeTint}
      editable={!isDisabled}
      keyboardType={keyboardType}
      maxLength={maxLength}
      onBlur={onBlur}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.mutedForeground}
      textAlign={isAndroid ? "left" : "right"}
      textStyle={{ ...LABEL, color: colors.mutedForeground }}
      value={state}
    />
  );

  return (
    <Column spacing={4} style={isAndroid ? ANDROID_PADDING : undefined}>
      {isAndroid ? (
        <>
          {title}
          {input}
        </>
      ) : (
        <Row alignment="center" spacing={LABEL_GAP}>
          {title}
          {input}
        </Row>
      )}
      {error ? (
        <SystemText textStyle={{ ...ERROR, color: colors.destructive }}>
          {error}
        </SystemText>
      ) : null}
    </Column>
  );
};
