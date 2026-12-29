import { DatePicker } from "@expo/ui/swift-ui";
import { environment, tint } from "@expo/ui/swift-ui/modifiers";
import { localDateOf, localDayOfDate } from "@freenary/app-model/date-boundary";

import { getLocale } from "@/paraglide/runtime.js";
import { useColors } from "@/shared/theme";

import type { FormDateProps } from "./form-date";

export const FormDate = ({
  label,
  max,
  min,
  onChange,
  value,
}: FormDateProps) => {
  const colors = useColors();

  return (
    <DatePicker
      modifiers={[environment("locale", getLocale()), tint(colors.nativeTint)]}
      onDateChange={(date) => onChange(localDayOfDate(date))}
      range={{ end: localDateOf(max), start: localDateOf(min) }}
      selection={localDateOf(value)}
      title={label}
    />
  );
};
