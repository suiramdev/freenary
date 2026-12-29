import { groupsOf } from "@freenary/app-model/notification-groups";
import type {
  NotificationEntry,
  NotificationRow,
} from "@freenary/app-model/notification-groups";

export type ShownRow =
  | Extract<NotificationRow, { kind: "item" }>
  | (Extract<NotificationRow, { kind: "bundle" }> & { isExpanded: boolean });

export interface NotificationSection {
  data: ShownRow[];
  isRead: boolean;
}

export const shownRowKey = (row: ShownRow): string =>
  row.kind === "item" ? row.notification.id : row.key;

export const notificationSectionsOf = (
  notifications: readonly NotificationEntry[],
  expanded: ReadonlySet<string>
): NotificationSection[] =>
  groupsOf(notifications).map(({ isRead, rows }) => ({
    data: rows.flatMap((row): ShownRow[] => {
      if (row.kind === "item") {
        return [row];
      }

      const isExpanded = expanded.has(row.key);

      return [
        { ...row, isExpanded },
        ...(isExpanded
          ? row.notifications.map((notification) => ({
              kind: "item" as const,
              notification,
            }))
          : []),
      ];
    }),
    isRead,
  }));
