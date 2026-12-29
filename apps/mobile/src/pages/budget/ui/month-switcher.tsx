import type { BudgetMonth } from "@freenary/domain/budget-month";
import { Pressable, StyleSheet, View } from "react-native";

import { monthLabel } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { useColors } from "@/shared/theme";
import { Icon, Text } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  buttons: { flexDirection: "row", gap: 10 },
  disabled: { opacity: 0.4 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 4,
  },
});

const capitalised = (label: string): string =>
  `${label.charAt(0).toLocaleUpperCase(getLocale())}${label.slice(1)}`;

const StepButton = ({
  icon,
  label,
  month,
  onChange,
}: {
  icon: IconName;
  label: string;
  month: BudgetMonth | null;
  onChange: (month: BudgetMonth) => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: month === null }}
      disabled={month === null}
      onPress={() => {
        if (month) {
          onChange(month);
        }
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.nativeGroup },
        month === null && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Icon color={colors.foreground} name={icon} />
    </Pressable>
  );
};

export const MonthSwitcher = ({
  month,
  next,
  onChange,
  previous,
}: {
  month: BudgetMonth;
  next: BudgetMonth | null;
  onChange: (month: BudgetMonth) => void;
  previous: BudgetMonth | null;
}) => (
  <View style={styles.row}>
    <Text
      accessibilityLiveRegion="polite"
      size="headline"
      style={styles.label}
      weight="semibold"
    >
      {capitalised(monthLabel(month))}
    </Text>
    <View style={styles.buttons}>
      <StepButton
        icon="chevron-left"
        label={m.budget_period_previous()}
        month={previous}
        onChange={onChange}
      />
      <StepButton
        icon="chevron-right"
        label={m.budget_period_next()}
        month={next}
        onChange={onChange}
      />
    </View>
  </View>
);
