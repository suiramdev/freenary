import { Picker, Row, Spacer, Text } from "@expo/ui";

import { useColors } from "@/shared/theme";

import type { FormPickerProps } from "./form-picker";
import { FONT_FAMILY } from "./text";

const LABEL = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };

export const FormPicker = <T extends string>({
  label,
  onChange,
  options,
  value,
}: FormPickerProps<T>) => {
  const colors = useColors();

  return (
    <Row alignment="center">
      <Text textStyle={{ ...LABEL, color: colors.foreground }}>{label}</Text>
      <Spacer flexible />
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
    </Row>
  );
};
