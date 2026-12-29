import { localDayOfDate } from "@freenary/app-model/date-boundary";
import type { DateLike } from "@freenary/app-model/date-boundary";
import type { Temporal } from "temporal-polyfill";

export interface ChatSummary {
  id: string;
  title: string | null;
  updatedAt: DateLike;
}

export interface ChatGroup {
  data: ChatSummary[];
  period: "earlier" | "today";
}

export const chatGroupsOf = (
  chats: readonly ChatSummary[],
  today: Temporal.PlainDate
): ChatGroup[] => {
  const isFromToday = ({ updatedAt }: ChatSummary) =>
    localDayOfDate(updatedAt).equals(today);

  const groups: ChatGroup[] = [
    { data: chats.filter(isFromToday), period: "today" },
    { data: chats.filter((chat) => !isFromToday(chat)), period: "earlier" },
  ];

  return groups.filter((group) => group.data.length > 0);
};
