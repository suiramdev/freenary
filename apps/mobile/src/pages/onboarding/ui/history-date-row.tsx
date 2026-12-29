import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { todayLocal } from "@freenary/app-model/calendar-day";
import { localDateOf, localDayOfDate } from "@freenary/app-model/date-boundary";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { useColors, useScheme } from "@/shared/theme";
import { Text, ValueRow } from "@/shared/ui";

const styles = StyleSheet.create({
  label: { flex: 1 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
  },
});

interface HistoryDateProps {
  onChange: (day: Temporal.PlainDate) => void;
  value: Temporal.PlainDate;
}

const Picker = ({
  onChange,
  onClose,
  value,
}: HistoryDateProps & { onClose?: () => void }) => {
  const colors = useColors();
  const scheme = useScheme();

  return (
    <DateTimePicker
      accentColor={colors.nativeTint}
      display={Platform.OS === "ios" ? "compact" : "default"}
      locale={getLocale()}
      maximumDate={localDateOf(todayLocal())}
      onDismiss={onClose}
      onValueChange={(_event, date) => {
        onClose?.();
        onChange(localDayOfDate(date));
      }}
      themeVariant={scheme}
      value={localDateOf(value)}
    />
  );
};

const IosDateRow = (props: HistoryDateProps) => (
  <View style={styles.row}>
    <Text style={styles.label}>{m.onboarding_history_period_date()}</Text>
    <Picker {...props} />
  </View>
);

const AndroidDateRow = (props: HistoryDateProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setIsOpen(true)}>
        <ValueRow
          label={m.onboarding_history_period_date()}
          value={props.value.toLocaleString(getLocale(), { dateStyle: "long" })}
        />
      </Pressable>
      {isOpen ? <Picker {...props} onClose={() => setIsOpen(false)} /> : null}
    </>
  );
};

export const HistoryDateRow =
  Platform.OS === "android" ? AndroidDateRow : IosDateRow;
