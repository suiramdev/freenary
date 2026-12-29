import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";

import {
  BudgetMonthForm,
  useBudgetMonthSetting,
} from "@/features/budget-month";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import { ListRow, ListScreen, ListSection } from "@/shared/ui";

import { useRecategorise } from "../model/use-recategorise";
import { useReportingCurrency } from "../model/use-reporting-currency";
import { CategoriesSection } from "./categories-section";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { MenuRow } from "./menu-row";

const currencyLabel = (code: string): string => {
  const name = new Intl.DisplayNames([getLocale()], { type: "currency" }).of(
    code
  );

  return name && name !== code ? `${code} · ${name}` : code;
};

const ReportingCurrencyRow = () => {
  const { choice, isSaving, reporting, save } = useReportingCurrency();

  if (reporting === undefined) {
    return <ListRow label={m.settings_reporting_currency_title()} />;
  }

  const automatic = m.settings_reporting_currency_automatic({
    currency: reporting.detected,
  });

  return (
    <MenuRow
      actions={[
        {
          isSelected: choice === null,
          label: automatic,
          onPress: () => save(null),
        },
        ...reporting.options.map((code) => ({
          isSelected: code === choice,
          label: currencyLabel(code),
          onPress: () => save(code),
        })),
      ]}
      isBusy={isSaving}
      label={m.settings_reporting_currency_title()}
      value={choice ?? automatic}
    />
  );
};

const MonthSection = () => {
  const { query, save, setting } = useBudgetMonthSetting();

  if (setting === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.settings_budget_load_error_title()} />
    ) : (
      <LoadingRows label={m.settings_budget_month_currency_title()} />
    );
  }

  return (
    <BudgetMonthForm
      onChange={save}
      title={m.settings_budget_month_currency_title()}
      value={setting}
    >
      <ReportingCurrencyRow />
    </BudgetMonthForm>
  );
};

export const BudgetSettingsPage = () => {
  const router = useRouter();
  const { data: profile } = useQuery(
    orpc.settings.getBudgetProfile.queryOptions()
  );

  const { askToRecategorise, isBusy } = useRecategorise();

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_budget_categories() }} />
      <ListScreen>
        <MonthSection />
        <ListSection title={m.settings_tab_budget()}>
          <ListRow
            accessory="chevron-right"
            label={m.mobile_budget_settings_lines()}
            onPress={() => router.push("/budget/edit")}
            value={profile?.lines.length.toString()}
          />
        </ListSection>
        <CategoriesSection />
        <ListSection footer={m.mobile_budget_settings_recategorise_note()}>
          <ListRow
            isBusy={isBusy}
            label={m.settings_recategorise_row_title()}
            onPress={askToRecategorise}
            tone="tint"
          />
        </ListSection>
      </ListScreen>
    </>
  );
};
