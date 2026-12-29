import { todayLocal } from "@freenary/app-model/calendar-day";
import { localDayOfDate } from "@freenary/app-model/date-boundary";
import { recentDateLabel } from "@freenary/app-model/recent-date";
import { merchantLabel } from "@freenary/app-model/upcoming-payments";
import {
  CATEGORY_GROUP_OF,
  SPENDING_CATEGORIES,
} from "@freenary/domain/taxonomy";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import {
  accountBalanceLabel,
  accountName,
  institutionLabel,
} from "@/entities/account";
import { categoryLabel } from "@/entities/category";
import { dashboardsQueryOptions } from "@/entities/dashboard";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import { formatCurrency } from "@/shared/lib/format-currency";

import { mainPages, useEveryPage } from "./page-entries";
import type { PageEntry } from "./page-entries";
import { recurringDetail } from "./recurring-detail";
import { matchingEntries } from "./search-entry";
import type { SearchEntry } from "./search-entry";

const IDLE_ROWS = 5;

const SPENDING_ONLY = SPENDING_CATEGORIES.filter(
  (category) => CATEGORY_GROUP_OF[category] === "spending"
);

export interface SearchSection {
  data: SearchEntry[];
  title: string;
}

const hasEntries = (section: SearchSection): boolean => section.data.length > 0;

export const useSearchSections = (typed: string): SearchSection[] => {
  const router = useRouter();
  const today = todayLocal();
  const overview = useQuery(orpc.portfolio.getOverview.queryOptions());
  const recurring = useQuery(orpc.budget.getRecurring.queryOptions());
  const saved = useQuery(dashboardsQueryOptions());
  const chats = useQuery(orpc.assistant.listConversations.queryOptions());
  const everyPage = useEveryPage();
  const reportingCurrency = overview.data?.currency ?? "EUR";

  const pageEntry = ({ detail, href, icon, label }: PageEntry) => ({
    detail,
    icon,
    id: `page:${label}`,
    label,
    onOpen: () => router.navigate(href),
  });

  const dashboards: SearchSection = {
    data: (saved.data?.dashboards ?? []).map(({ id, title }) => ({
      icon: "layout-dashboard",
      id: `dashboard:${id}`,
      label: title,
      onOpen: () =>
        router.push({ params: { id }, pathname: "/dashboard/[id]" }),
    })),
    title: m.command_menu_group_dashboards(),
  };

  const conversations: SearchSection = {
    data: (chats.data?.conversations ?? []).map(({ id, title, updatedAt }) => ({
      detail: recentDateLabel(localDayOfDate(updatedAt), today, getLocale()),
      icon: "messages",
      id: `chat:${id}`,
      label: title ?? m.ask_untitled_chat(),
      onOpen: () =>
        router.push({ params: { id }, pathname: "/conversation/[id]" }),
    })),
    title: m.command_menu_group_chats(),
  };

  if (typed === "") {
    return [
      { ...dashboards, data: dashboards.data.slice(0, IDLE_ROWS) },
      { ...conversations, data: conversations.data.slice(0, IDLE_ROWS) },
      {
        data: mainPages().map(pageEntry),
        title: m.command_menu_group_pages(),
      },
    ].filter(hasEntries);
  }

  const sections: SearchSection[] = [
    {
      data: (overview.data?.accounts ?? []).map((account) => ({
        detail: institutionLabel(account),
        icon: "landmark",
        id: `account:${account.id}`,
        label: accountName(account),
        onOpen: () =>
          router.push({
            params: { id: account.id },
            pathname: "/account/[id]",
          }),
        value: accountBalanceLabel(account, reportingCurrency) ?? undefined,
      })),
      title: m.command_menu_group_accounts(),
    },
    {
      data: SPENDING_ONLY.map((category) => ({
        icon: "tag",
        id: `category:${category}`,
        label: categoryLabel(category),
        onOpen: () =>
          showTransactions({
            filters: [
              { field: "category", operator: "is", values: [category] },
            ],
          }),
      })),
      title: m.command_menu_group_categories(),
    },
    {
      data: (recurring.data?.items ?? []).map((payment) => ({
        detail: recurringDetail(payment),
        icon: "repeat",
        id: `recurring:${payment.merchantKey}`,
        label: merchantLabel(payment),
        onOpen: () =>
          router.push({
            params: { search: merchantLabel(payment) },
            pathname: "/recurring",
          }),
        value: `≈ ${formatCurrency(payment.typicalAmountMinor, payment.currency)}`,
      })),
      title: m.command_menu_group_recurring(),
    },
    dashboards,
    conversations,
    { data: everyPage.map(pageEntry), title: m.command_menu_group_pages() },
  ];

  return sections.flatMap((section) => {
    const entries = matchingEntries(section.data, typed);

    return entries.length > 0 ? [{ ...section, data: entries }] : [];
  });
};
