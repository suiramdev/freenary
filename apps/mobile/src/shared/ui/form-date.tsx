import { RNHostView } from "@expo/ui";
import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { localDateOf, localDayOfDate } from "@freenary/app-model/date-boundary";
import { useState } from "react";
import { View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { getLocale } from "@/paraglide/runtime.js";
import { useColors, useScheme } from "@/shared/theme";

import { FormRow } from "./form";

export interface FormDateProps {
  label: string;
  max: Temporal.PlainDate;
  min: Temporal.PlainDate;
  onChange: (value: Temporal.PlainDate) => void;
  value: Temporal.PlainDate;
}

export const FormDate = ({
  label,
  max,
  min,
  onChange,
  value,
}: FormDateProps) => {
  const colors = useColors();
  const scheme = useScheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <FormRow
        label={label}
        onPress={() => setIsOpen(true)}
        value={value.toLocaleString(getLocale(), { dateStyle: "long" })}
      />
      {isOpen ? (
        <RNHostView matchContents>
          <View>
            <DateTimePicker
              accentColor={colors.nativeTint}
              maximumDate={localDateOf(max)}
              minimumDate={localDateOf(min)}
              onDismiss={() => setIsOpen(false)}
              onValueChange={(_event, date) => {
                setIsOpen(false);
                onChange(localDayOfDate(date));
              }}
              themeVariant={scheme}
              value={localDateOf(value)}
            />
          </View>
        </RNHostView>
      ) : null}
    </>
  );
};
