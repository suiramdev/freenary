import { showsSubscriptionSettings } from "@freenary/app-model/assistant-subscription-choice";
import { useQuery } from "@tanstack/react-query";
import type { Href } from "expo-router";

import { assistantStatusQueryOptions } from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import type { IconName } from "@/shared/ui";

export interface PageEntry {
  detail?: string;
  href: Href;
  icon: IconName;
  label: string;
}

export const mainPages = (): PageEntry[] => [
  { href: "/recurring", icon: "repeat", label: m.nav_budget_recurring() },
  { href: "/goals", icon: "target", label: m.nav_goals() },
  { href: "/budget", icon: "chart-pie", label: m.home_budget_title() },
  { href: "/settings", icon: "settings", label: m.nav_settings() },
];

const tabPages = (): PageEntry[] => [
  { href: "/", icon: "house", label: m.nav_home() },
  { href: "/ask", icon: "messages", label: m.nav_ask() },
  {
    href: "/transactions",
    icon: "receipt",
    label: m.nav_budget_transactions(),
  },
  { href: "/wealth", icon: "chart-pie", label: m.nav_wealth() },
];

const settingsPage = (href: Href, label: string): PageEntry => ({
  detail: m.nav_settings(),
  href,
  icon: "settings",
  label,
});

export const useEveryPage = (): PageEntry[] => {
  const instance = useQuery(orpc.instance.status.queryOptions());
  const assistant = useQuery(assistantStatusQueryOptions());
  const isOperator = instance.data?.isOperator === true;
  const hasAssistantSettings =
    isOperator || showsSubscriptionSettings(assistant.data);

  return [
    ...tabPages(),
    ...mainPages(),
    settingsPage("/settings/account", m.settings_tab_account()),
    settingsPage("/settings/devices", m.settings_tab_devices()),
    settingsPage("/settings/preferences", m.settings_tab_preferences()),
    settingsPage("/settings/banks", m.settings_tab_banks()),
    settingsPage("/settings/budget", m.settings_tab_budget_categories()),
    ...(hasAssistantSettings
      ? [settingsPage("/settings/assistant", m.settings_tab_assistant())]
      : []),
    settingsPage("/settings/data", m.settings_tab_data()),
    ...(isOperator
      ? [settingsPage("/settings/server", m.settings_tab_server())]
      : []),
  ];
};
