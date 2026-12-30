import { localDayOfDate } from "@freenary/app-model/date-boundary";
import type { DateLike } from "@freenary/app-model/date-boundary";
import { Button } from "@freenary/ui/components/button";
import { Skeleton } from "@freenary/ui/components/skeleton";
import { Tabs, TabsItem, TabsPanel } from "@freenary/ui/components/tabs";
import { cn } from "@freenary/ui/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboardIcon,
  MessageCircleIcon,
  PlusIcon,
} from "kubai-icons-react/line";
import type { KubaiIconComponent } from "kubai-icons-react/line";
import { useId, useRef, useState } from "react";
import type { Temporal } from "temporal-polyfill";

import type { DashboardSummary } from "@/entities/dashboard";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { recentDateLabel } from "@/shared/lib/calendar-day";

import { ChatRowMenu } from "./chat-row-menu";
import { DeleteChatDialog } from "./delete-chat-dialog";

export interface ChatSummary {
  id: string;
  title: string | null;
  updatedAt: DateLike;
}

interface ChatListProps {
  chats: ChatSummary[] | undefined;
  dashboards: DashboardSummary[] | undefined;
  deletingChatId: string | null;
  onDeleteChat: (chatId: string) => void;
  today: Temporal.PlainDate;
}

interface DeleteRequest {
  chatId: string;
  trigger: HTMLElement | null;
}

interface RowContentProps {
  date: Temporal.PlainDate;
  icon: KubaiIconComponent;
  title: string;
  today: Temporal.PlainDate;
}

const LIST_TABS = ["chats", "dashboards"] as const;

const SKELETON_ROWS = 5;

const AddIcon = PlusIcon;

const rowClass = "hover:bg-accent flex items-center rounded-md";

const rowLinkClass =
  "focus-visible:ring-ring/50 flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-sm outline-none focus-visible:ring-3";

const RowContent = ({ date, icon: Icon, title, today }: RowContentProps) => (
  <>
    <Icon
      aria-hidden="true"
      className="text-muted-foreground size-4 shrink-0"
    />
    <span className="min-w-0 flex-1 truncate">{title}</span>
    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
      {recentDateLabel(date, today, getLocale())}
    </span>
  </>
);

const ListSkeleton = ({ label }: { label: string }) => (
  <div aria-busy="true" className="flex flex-col gap-1 px-2 py-1">
    <output className="sr-only">{label}</output>
    <div aria-hidden="true" className="flex flex-col gap-3">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <Skeleton className="h-5" key={index} />
      ))}
    </div>
  </div>
);

const EmptyList = ({ children }: { children: string }) => (
  <p className="text-muted-foreground px-2 py-1 text-sm text-pretty">
    {children}
  </p>
);

export const ChatList = ({
  chats,
  dashboards,
  deletingChatId,
  onDeleteChat,
  today,
}: ChatListProps) => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const tabsId = useId();
  const [selectedIndex, setSelectedIndex] = useState(
    pathname.startsWith("/dashboards") ? 1 : 0
  );

  const newChatRef = useRef<HTMLButtonElement>(null);
  const [deleteRequest, setDeleteRequest] = useState<DeleteRequest | null>(
    null
  );

  const [isConfirming, setIsConfirming] = useState(false);
  const isRequestedChatListed =
    chats?.some(({ id }) => id === deleteRequest?.chatId) ?? false;

  const focusAfterDialog = () =>
    deleteRequest?.trigger?.isConnected
      ? deleteRequest.trigger
      : newChatRef.current;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <Button
        className="w-full justify-start"
        leadingIcon={AddIcon}
        ref={newChatRef}
        render={<Link to="/ask" />}
        variant="secondary"
      >
        {m.ask_new_chat()}
      </Button>
      <Tabs
        idPrefix={tabsId}
        onSelect={setSelectedIndex}
        selectedIndex={selectedIndex}
      >
        {LIST_TABS.map((tab, index) => (
          <TabsItem
            index={index}
            key={tab}
            label={tab === "chats" ? m.ask_tab_chats() : m.ask_tab_dashboards()}
          />
        ))}
      </Tabs>
      <TabsPanel
        className="min-h-0 flex-1 overflow-y-auto"
        idPrefix={tabsId}
        index={0}
        selectedIndex={selectedIndex}
      >
        {chats === undefined && <ListSkeleton label={m.ask_chats_loading()} />}
        {chats?.length === 0 && <EmptyList>{m.ask_chats_empty()}</EmptyList>}
        <ul className="flex flex-col gap-0.5">
          {chats?.map((chat) => {
            const current = pathname === `/ask/${chat.id}`;
            const title = chat.title ?? m.ask_untitled_chat();

            return (
              <li
                className={cn(rowClass, "pe-1", current && "bg-accent")}
                key={chat.id}
              >
                <Link
                  aria-current={current ? "page" : undefined}
                  className={rowLinkClass}
                  params={{ conversationId: chat.id }}
                  title={chat.title ?? undefined}
                  to="/ask/$conversationId"
                >
                  <RowContent
                    date={localDayOfDate(chat.updatedAt)}
                    icon={MessageCircleIcon}
                    title={title}
                    today={today}
                  />
                </Link>
                <ChatRowMenu
                  onDelete={(trigger) => {
                    setDeleteRequest({ chatId: chat.id, trigger });
                    setIsConfirming(true);
                  }}
                  title={title}
                />
              </li>
            );
          })}
        </ul>
      </TabsPanel>
      <TabsPanel
        className="min-h-0 flex-1 overflow-y-auto"
        idPrefix={tabsId}
        index={1}
        selectedIndex={selectedIndex}
      >
        {dashboards === undefined && (
          <ListSkeleton label={m.dashboards_loading()} />
        )}
        {dashboards?.length === 0 && (
          <EmptyList>{m.ask_dashboards_empty()}</EmptyList>
        )}
        <ul className="flex flex-col gap-0.5">
          {dashboards?.map((dashboard) => (
            <li className={rowClass} key={dashboard.id}>
              <Link
                className={rowLinkClass}
                params={{ dashboardId: dashboard.id }}
                title={dashboard.title}
                to="/dashboards/$dashboardId"
              >
                <RowContent
                  date={localDayOfDate(dashboard.updatedAt)}
                  icon={LayoutDashboardIcon}
                  title={dashboard.title}
                  today={today}
                />
              </Link>
            </li>
          ))}
        </ul>
      </TabsPanel>
      <DeleteChatDialog
        finalFocus={focusAfterDialog}
        isDeleting={
          deletingChatId !== null && deletingChatId === deleteRequest?.chatId
        }
        onConfirm={() => {
          if (deleteRequest) {
            onDeleteChat(deleteRequest.chatId);
          }
        }}
        onOpenChange={setIsConfirming}
        open={isConfirming && isRequestedChatListed}
      />
    </div>
  );
};
