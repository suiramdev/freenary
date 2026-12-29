import { todayLocal } from "@freenary/app-model/calendar-day";
import {
  HISTORY_PERIODS,
  transactionsFromOf,
} from "@freenary/app-model/transactions-from";
import type {
  HistoryChoice,
  HistoryPeriod,
} from "@freenary/app-model/transactions-from";
import type { BudgetMonthSetting } from "@freenary/domain/budget-month";
import { StyleSheet, View } from "react-native";
import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import {
  Button,
  ChoiceCard,
  Menu,
  RowGroup,
  Text,
  ValueRow,
} from "@/shared/ui";
import type { MenuAction } from "@/shared/ui";

import { HistoryDateRow } from "./history-date-row";
import { StepScreen } from "./step-screen";

const PERIOD_LABELS = {
  all: m.onboarding_history_period_all,
  date: m.onboarding_history_period_date,
  months: m.onboarding_history_period_months,
  years: m.onboarding_history_period_years,
} satisfies Record<HistoryPeriod, () => string>;

const COUNTS = Array.from({ length: 12 }, (_, index) => index + 1);

const styles = StyleSheet.create({
  choices: { gap: 12, paddingHorizontal: 8 },
  note: { paddingHorizontal: 16 },
  period: { gap: 8 },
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

const PeriodFields = ({
  budgetMonth,
  onChange,
  value,
}: {
  budgetMonth: BudgetMonthSetting;
  onChange: (choice: HistoryChoice) => void;
  value: HistoryChoice;
}) => {
  const { count, period } = value;
  const from = transactionsFromOf(value, budgetMonth, todayLocal());

  return (
    <View style={styles.period}>
      <RowGroup>
        <MenuRow
          actions={HISTORY_PERIODS.map((listed) => ({
            isSelected: listed === period,
            label: PERIOD_LABELS[listed](),
            onPress: () => onChange({ ...value, period: listed }),
          }))}
          label={m.onboarding_history_period_label()}
          value={PERIOD_LABELS[period]()}
        />
        {period === "months" || period === "years" ? (
          <MenuRow
            actions={COUNTS.map((listed) => ({
              isSelected: listed === count,
              label: String(listed),
              onPress: () => onChange({ ...value, count: listed }),
            }))}
            label={m.mobile_onboarding_count()}
            value={String(count)}
          />
        ) : null}
        {period === "date" ? (
          <HistoryDateRow
            onChange={(day) => onChange({ ...value, date: day.toString() })}
            value={Temporal.PlainDate.from(value.date)}
          />
        ) : null}
      </RowGroup>
      <View style={styles.note}>
        <Text size="footnote" tone="muted">
          {from
            ? m.onboarding_history_from({
                date: from.toLocaleString(getLocale(), { dateStyle: "long" }),
              })
            : m.onboarding_history_from_all()}
        </Text>
      </View>
    </View>
  );
};

export const StartStep = ({
  budgetMonth,
  onChange,
  onContinue,
  value,
}: {
  budgetMonth: BudgetMonthSetting;
  onChange: (choice: HistoryChoice) => void;
  onContinue: () => void;
  value: HistoryChoice;
}) => (
  <StepScreen
    footer={<Button label={m.onboarding_continue()} onPress={onContinue} />}
    text={m.onboarding_history_description()}
    title={m.onboarding_history_title()}
  >
    <View accessibilityRole="radiogroup" style={styles.choices}>
      <ChoiceCard
        isSelected={value.mode === "fresh"}
        onPress={() => onChange({ ...value, mode: "fresh" })}
        text={m.mobile_onboarding_fresh_text()}
        title={m.mobile_onboarding_fresh_title()}
      />
      <ChoiceCard
        isSelected={value.mode === "history"}
        onPress={() => onChange({ ...value, mode: "history" })}
        text={m.onboarding_history_import_hint()}
        title={m.onboarding_history_import_label()}
      />
    </View>
    {value.mode === "history" ? (
      <PeriodFields
        budgetMonth={budgetMonth}
        onChange={onChange}
        value={value}
      />
    ) : null}
  </StepScreen>
);
