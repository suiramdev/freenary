import {
  ListItem,
  RNHostView,
  Switch,
  Text as SystemText,
  TextInput,
} from "@expo/ui";
import type { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import type { KeyboardTypeOptions } from "react-native";

import { useColors } from "@/shared/theme";
import type { Colors } from "@/shared/theme";

import { SectionContainer } from "./form-layout";
import { Icon } from "./icon";
import type { IconName } from "./icon";
import { FONT_FAMILY, Text } from "./text";
import { Toggle } from "./toggle";
import { useFieldText } from "./use-field-text";

const styles = StyleSheet.create({
  trailing: { alignItems: "center", flexDirection: "row", gap: 6 },
});

export { FormContainer as Form } from "./form-layout";

const LABEL = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };
const FOOTNOTE = { fontFamily: FONT_FAMILY.regular, fontSize: 13 };

export type FormAccessory =
  | "check"
  | "chevron"
  | "copy"
  | "external"
  | "menu"
  | "none";

export type FormTone = "default" | "destructive" | "tint";

const ACCESSORY_ICONS = {
  check: "check",
  chevron: "chevron-right",
  copy: "copy",
  external: "arrow-up-right",
  menu: "chevrons-up-down",
} as const satisfies Record<Exclude<FormAccessory, "none">, IconName>;

const TINTED: ReadonlySet<FormAccessory> = new Set(["check", "copy"]);

const labelColor = (tone: FormTone, colors: Colors): string =>
  ({
    default: colors.foreground,
    destructive: colors.destructive,
    tint: colors.nativeTint,
  })[tone];

const GLYPH_SIZE = 22;

const androidRowKey = (isPressable: boolean): string | undefined =>
  Platform.OS === "android" ? `pressable-${isPressable}` : undefined;

const Embedded = ({ children }: { children: ReactNode }) =>
  Platform.OS === "android" ? (
    <RNHostView matchContents>
      <View>{children}</View>
    </RNHostView>
  ) : (
    <View>{children}</View>
  );

const SectionNote = ({
  isError = false,
  text,
}: {
  isError?: boolean;
  text: string;
}) => {
  const colors = useColors();

  return (
    <SystemText
      textStyle={{
        ...FOOTNOTE,
        color: isError ? colors.destructive : colors.mutedForeground,
      }}
    >
      {text}
    </SystemText>
  );
};

export const FormSection = ({
  children,
  footer,
  isFooterError,
  title,
}: {
  children: ReactNode;
  footer?: string;
  isFooterError?: boolean;
  title?: string;
}) => (
  <SectionContainer
    footer={
      footer ? <SectionNote isError={isFooterError} text={footer} /> : undefined
    }
    header={title ? <SectionNote text={title} /> : undefined}
  >
    {children}
  </SectionContainer>
);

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
      colors={{ containerColor: "transparent" }}
      key={androidRowKey(onPress !== undefined)}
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
}) => {
  const colors = useColors();

  return Platform.OS === "android" ? (
    <ListItem
      colors={{ containerColor: "transparent" }}
      key={androidRowKey(!disabled)}
      onPress={disabled ? undefined : () => onChange(!value)}
      trailing={
        <Embedded>
          <Toggle
            isDisabled={disabled}
            isOn={value}
            label={label}
            onChange={onChange}
          />
        </Embedded>
      }
    >
      <SystemText textStyle={{ ...LABEL, color: colors.foreground }}>
        {label}
      </SystemText>
    </ListItem>
  ) : (
    <Switch
      disabled={disabled}
      label={label}
      onValueChange={onChange}
      testID={testID}
      value={value}
    />
  );
};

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
  const state = useFieldText(value, onChange);

  return (
    <TextInput
      {...input}
      accessibilityLabel={label}
      cursorColor={colors.nativeTint}
      editable={!disabled}
      placeholder={placeholder}
      placeholderTextColor={colors.mutedForeground}
      textStyle={{ ...LABEL, color: colors.foreground }}
      value={state}
    />
  );
};
