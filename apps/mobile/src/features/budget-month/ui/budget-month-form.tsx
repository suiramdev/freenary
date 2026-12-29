import { budgetMonthExample } from "@freenary/app-model/budget-month-label";
import { todayLocal } from "@freenary/app-model/calendar-day";
import {
  BUDGET_MONTH_ANCHORS,
  budgetMonthOfDay,
  budgetMonthRuleOf,
  MAX_BUDGET_MONTH_START_DAY,
} from "@freenary/domain/budget-month";
import type {
  BudgetMonthAnchor,
  BudgetMonthSetting,
} from "@freenary/domain/budget-month";
import { holidayCountries } from "@freenary/domain/public-holidays";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { Menu, RowGroup, Text, ValueRow } from "@/shared/ui";
import type { MenuAction } from "@/shared/ui";

const ANCHOR_LABELS = {
  DAY_OF_MONTH: m.budget_month_anchor_day_of_month,
  FIRST_WORKING_DAY: m.budget_month_anchor_first_working_day,
  LAST_DAY: m.budget_month_anchor_last_day,
  LAST_WORKING_DAY: m.budget_month_anchor_last_working_day,
} satisfies Record<BudgetMonthAnchor, () => string>;

const START_DAYS = Array.from(
  { length: MAX_BUDGET_MONTH_START_DAY },
  (_, index) => index + 1
);

const NO_COUNTRY = "–";

const styles = StyleSheet.create({
  note: { paddingHorizontal: 16 },
  section: { gap: 8 },
});

const MenuRow = ({
  actions,
  label,
  value,
}: {
  actions: readonly MenuAction[];
  label: string;
  value: string;
}) => (
  <Menu actions={actions} isFullWidth label={`${label}, ${value}`}>
    <ValueRow accessory="chevrons-up-down" label={label} value={value} />
  </Menu>
);

const HolidayCountryRow = ({
  onChange,
  value,
}: {
  onChange: (country: string) => void;
  value: string | null;
}) => {
  const locale = getLocale();
  const names = holidayCountries(locale);
  const countries = Object.entries(names).toSorted(([, left], [, right]) =>
    left.localeCompare(right, locale)
  );

  return (
    <MenuRow
      actions={countries.map(([code, name]) => ({
        isSelected: code === value,
        label: name,
        onPress: () => onChange(code),
      }))}
      label={m.mobile_budget_month_holidays()}
      value={value === null ? NO_COUNTRY : (names[value] ?? value)}
    />
  );
};

export const BudgetMonthForm = ({
  children,
  label = m.mobile_budget_month_salary(),
  leading,
  onChange,
  title,
  value,
}: {
  children?: ReactNode;
  label?: string;
  leading?: ReactNode;
  onChange: (setting: BudgetMonthSetting) => void;
  title?: string;
  value: BudgetMonthSetting;
}) => {
  const { anchor, country, startDay } = value;
  const rule = budgetMonthRuleOf(value);
  const example = budgetMonthExample(
    budgetMonthOfDay(todayLocal(), rule),
    rule,
    getLocale()
  );

  const hasHolidays =
    anchor === "LAST_WORKING_DAY" || anchor === "FIRST_WORKING_DAY";

  return (
    <View style={styles.section}>
      {title ? (
        <View style={styles.note}>
          <Text
            accessibilityRole="header"
            size="footnote"
            tone="muted"
            weight="medium"
          >
            {title}
          </Text>
        </View>
      ) : null}
      <RowGroup>
        {leading}
        <MenuRow
          actions={BUDGET_MONTH_ANCHORS.map((listed) => ({
            isSelected: listed === anchor,
            label: ANCHOR_LABELS[listed](),
            onPress: () => onChange({ ...value, anchor: listed }),
          }))}
          label={label}
          value={ANCHOR_LABELS[anchor]()}
        />
        {anchor === "DAY_OF_MONTH" ? (
          <MenuRow
            actions={START_DAYS.map((day) => ({
              isSelected: day === startDay,
              label: String(day),
              onPress: () => onChange({ ...value, startDay: day }),
            }))}
            label={m.mobile_budget_month_day()}
            value={String(startDay)}
          />
        ) : null}
        {hasHolidays ? (
          <HolidayCountryRow
            onChange={(chosen) => onChange({ ...value, country: chosen })}
            value={country}
          />
        ) : null}
        {children}
      </RowGroup>
      <View style={styles.note}>
        <Text size="footnote" tone="muted">
          {m.budget_month_start_example(example)}
        </Text>
      </View>
    </View>
  );
};
