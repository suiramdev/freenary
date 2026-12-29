import { DropdownMenu, DropdownMenuItem, Text } from "@expo/ui/jetpack-compose";
import { useState } from "react";

import { useColors } from "@/shared/theme";

import { FormRow } from "./form";
import { FONT_FAMILY } from "./text";

const LABEL = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };

export interface FormPickerProps<T extends string> {
  label: string;
  onChange: (value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}

export const FormPicker = <T extends string>({
  label,
  onChange,
  options,
  value,
}: FormPickerProps<T>) => {
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DropdownMenu
      color={colors.nativeAlert}
      expanded={isOpen}
      onDismissRequest={() => setIsOpen(false)}
    >
      <DropdownMenu.Trigger>
        <FormRow
          accessory="menu"
          label={label}
          onPress={() => setIsOpen(true)}
          value={options.find((option) => option.value === value)?.label}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Items>
        {options.map((option) => (
          <DropdownMenuItem
            elementColors={{
              textColor:
                option.value === value ? colors.nativeTint : colors.foreground,
            }}
            key={option.value}
            onClick={() => {
              setIsOpen(false);
              onChange(option.value);
            }}
          >
            <DropdownMenuItem.Text>
              <Text style={LABEL}>{option.label}</Text>
            </DropdownMenuItem.Text>
          </DropdownMenuItem>
        ))}
      </DropdownMenu.Items>
    </DropdownMenu>
  );
};
