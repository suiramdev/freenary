import {
  Column,
  FieldGroup,
  Host,
  ListItem,
  Picker,
  RNHostView,
  Row,
  Spacer,
  Switch,
  Text as SystemText,
  TextInput,
  useNativeState,
} from "@expo/ui";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import type { KeyboardTypeOptions } from "react-native";

import { useColors, useScheme } from "@/shared/theme";
import type { Colors } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { FONT_FAMILY, Text } from "./text";

const styles = StyleSheet.create({
  host: { flex: 1 },
  trailing: { alignItems: "center", flexDirection: "row", gap: 6 },
});

const LABEL = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };
const FOOTNOTE = { fontFamily: FONT_FAMILY.regular, fontSize: 13 };

export type FormAccessory = "check" | "chevron" | "copy" | "external" | "none";

export type FormTone = "default" | "destructive" | "tint";

const ACCESSORY_ICONS = {
  check: "check",
  chevron: "chevron-right",
  copy: "copy",
  external: "arrow-up-right",
} as const satisfies Record<Exclude<FormAccessory, "none">, IconName>;

const TINTED: ReadonlySet<FormAccessory> = new Set(["check", "copy"]);

const labelColor = (tone: FormTone, colors: Colors): string =>
  ({
    default: colors.foreground,
    destructive: colors.destructive,
    tint: colors.nativeTint,
  })[tone];

const GLYPH_SIZE = 22;

const Embedded = ({ children }: { children: ReactNode }) =>
  Platform.OS === "android" ? (
    <RNHostView matchContents>
      <View>{children}</View>
    </RNHostView>
  ) : (
    <View>{children}</View>
  );

export const Form = ({ children }: { children: ReactNode }) => {
  const scheme = useScheme();
  const colors = useColors();

  return (
    <Host
      colorScheme={scheme}
      seedColor={colors.brandPink}
      style={[styles.host, { backgroundColor: colors.nativeGround }]}
      useViewportSizeMeasurement
    >
      <FieldGroup style={{ backgroundColor: colors.nativeGround }}>
        {children}
      </FieldGroup>
    </Host>
  );
};

export const FormSection = ({
  children,
  footer,
  title,
}: {
  children: ReactNode;
  footer?: string;
  title?: string;
}) => {
  const colors = useColors();

  return (
    <FieldGroup.Section>
      {title ? (
        <FieldGroup.SectionHeader>
          <SystemText
            textStyle={{ ...FOOTNOTE, color: colors.mutedForeground }}
          >
            {title}
          </SystemText>
        </FieldGroup.SectionHeader>
      ) : null}
      {children}
      {footer ? (
        <FieldGroup.SectionFooter>
          <SystemText
            textStyle={{ ...FOOTNOTE, color: colors.mutedForeground }}
          >
            {footer}
          </SystemText>
        </FieldGroup.SectionFooter>
      ) : null}
    </FieldGroup.Section>
  );
};

export const FormRow = ({
  accessory = "none",
  detail,
  icon,
  label,
  leading,
  onPress,
  testID,
  tone = "default",
  value,
}: {
  accessory?: FormAccessory;
  detail?: string;
  icon?: IconName;
  label: string;
  leading?: ReactNode;
  onPress?: () => void;
  testID?: string;
  tone?: FormTone;
  value?: string;
}) => {
  const colors = useColors();
  const glyph = icon ? (
    <Icon color={colors.mutedForeground} name={icon} size={GLYPH_SIZE} />
  ) : (
    leading
  );

  const accessoryIcon =
    accessory === "none" ? null : ACCESSORY_ICONS[accessory];

  return (
    <ListItem
      leading={glyph ? <Embedded>{glyph}</Embedded> : undefined}
      onPress={onPress}
      supportingText={
        detail ? (
          <SystemText
            textStyle={{ ...FOOTNOTE, color: colors.mutedForeground }}
          >
            {detail}
          </SystemText>
        ) : undefined
      }
      testID={testID}
      trailing={
        value || accessoryIcon ? (
          <Embedded>
            <View style={styles.trailing}>
              {value ? <Text tone="muted">{value}</Text> : null}
              {accessoryIcon ? (
                <Icon
                  color={
                    TINTED.has(accessory)
                      ? colors.nativeTint
                      : colors.mutedForeground
                  }
                  name={accessoryIcon}
                  size={18}
                />
              ) : null}
            </View>
          </Embedded>
        ) : undefined
      }
    >
      <SystemText textStyle={{ ...LABEL, color: labelColor(tone, colors) }}>
        {label}
      </SystemText>
    </ListItem>
  );
};

export const FormSwitch = ({
  disabled = false,
  label,
  onChange,
  testID,
  value,
}: {
  disabled?: boolean;
  label: string;
  onChange: (value: boolean) => void;
  testID?: string;
  value: boolean;
}) => (
  <Switch
    disabled={disabled}
    label={label}
    onValueChange={onChange}
    testID={testID}
    value={value}
  />
);

export const FormTextInput = ({
  label,
  onChange,
  value,
  ...props
}: {
  autoCapitalize?: "characters" | "none" | "sentences" | "words";
  autoFocus?: boolean;
  disabled?: boolean;
  keyboardType?: KeyboardTypeOptions;
  label: string;
  multiline?: boolean;
  onChange: (value: string) => void;
  onSubmitEditing?: () => void;
  placeholder?: string;
  testID?: string;
  value: string;
}) => {
  const { disabled = false, placeholder = label, ...input } = props;
  const colors = useColors();
  const state = useNativeState(value);

  useEffect(() => {
    if (state.get() !== value) {
      state.set(value);
    }
  }, [state, value]);

  return (
    <TextInput
      {...input}
      accessibilityLabel={label}
      cursorColor={colors.nativeTint}
      editable={!disabled}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.mutedForeground}
      textStyle={{ ...LABEL, color: colors.foreground }}
      value={state}
    />
  );
};

export const FormPicker = <T extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}) => {
  const colors = useColors();
  const picker = (
    <Picker
      accessibilityLabel={label}
      onValueChange={onChange}
      selectedValue={value}
    >
      {options.map((option) => (
        <Picker.Item
          key={option.value}
          label={option.label}
          value={option.value}
        />
      ))}
    </Picker>
  );

  const title = (
    <SystemText textStyle={{ ...LABEL, color: colors.foreground }}>
      {label}
    </SystemText>
  );

  if (Platform.OS === "android") {
    return (
      <Column spacing={6} style={{ padding: 16 }}>
        {title}
        {picker}
      </Column>
    );
  }

  return (
    <Row alignment="center">
      {title}
      <Spacer flexible />
      {picker}
    </Row>
  );
};
