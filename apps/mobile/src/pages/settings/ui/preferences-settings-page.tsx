import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { getLocale, locales } from "@/paraglide/runtime.js";
import { orpc, queryClient } from "@/shared/api";
import { chooseLocale } from "@/shared/i18n";
import { showToast } from "@/shared/lib/toast";
import { chooseTheme, useThemeChoice } from "@/shared/theme";
import type { ThemeChoice } from "@/shared/theme";
import { ListScreen, ListSection } from "@/shared/ui";

import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { MenuRow } from "./menu-row";
import { SwitchRow } from "./switch-row";

const THEME_LABELS = {
  dark: m.theme_dark,
  light: m.theme_light,
  system: m.theme_system,
} satisfies Record<ThemeChoice, () => string>;

const THEMES = ["system", "light", "dark"] as const;

const LANGUAGE_NAMES = { en: "English", fr: "Français" } as const;

const NOTIFICATION_TEXTS = {
  income_received: {
    detail: m.mobile_preferences_income_note,
    label: m.settings_notifications_income_title,
  },
  payment_made: {
    detail: m.mobile_preferences_payment_note,
    label: m.settings_notifications_payment_title,
  },
};

const AppearanceSection = () => {
  const theme = useThemeChoice();
  const language = getLocale();

  return (
    <ListSection
      footer={m.mobile_preferences_note()}
      title={m.settings_tab_appearance()}
    >
      <MenuRow
        actions={THEMES.map((choice) => ({
          isSelected: choice === theme,
          label: THEME_LABELS[choice](),
          onPress: () => chooseTheme(choice),
        }))}
        label={m.theme_switcher_label()}
        value={THEME_LABELS[theme]()}
      />
      <MenuRow
        actions={locales.map((locale) => ({
          isSelected: locale === language,
          label: LANGUAGE_NAMES[locale],
          onPress: () => chooseLocale(locale),
        }))}
        label={m.locale_switcher_label()}
        value={LANGUAGE_NAMES[language]}
      />
    </ListSection>
  );
};

const NotificationsSection = () => {
  const options = orpc.notifications.preferences.queryOptions();
  const query = useQuery({ ...options, meta: { errorShownInline: true } });
  const saving = useMutation(
    orpc.notifications.setPreference.mutationOptions({
      onError: () => {
        showToast({ text: m.mobile_preferences_save_error(), tone: "error" });
      },
      onSettled: () =>
        queryClient.invalidateQueries({ queryKey: options.queryKey }),
    })
  );

  if (query.data === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.mobile_preferences_load_error()} />
    ) : (
      <LoadingRows label={m.settings_tab_notifications()} />
    );
  }

  return (
    <ListSection title={m.settings_tab_notifications()}>
      {query.data.map(({ enabled, type }) => (
        <SwitchRow
          detail={NOTIFICATION_TEXTS[type].detail()}
          isDisabled={saving.isPending}
          isOn={
            saving.isPending && saving.variables.type === type
              ? saving.variables.enabled
              : enabled
          }
          key={type}
          label={NOTIFICATION_TEXTS[type].label()}
          onChange={(isOn) => saving.mutate({ enabled: isOn, type })}
        />
      ))}
    </ListSection>
  );
};

export const PreferencesSettingsPage = () => (
  <>
    <Stack.Screen options={{ title: m.settings_tab_preferences() }} />
    <ListScreen>
      <AppearanceSection />
      <NotificationsSection />
    </ListScreen>
  </>
);
