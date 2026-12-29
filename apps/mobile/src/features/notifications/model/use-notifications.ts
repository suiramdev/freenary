import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import {
  withNotificationsRead,
  withoutNotifications,
} from "@freenary/app-model/notification-list";
import type { NotificationList } from "@freenary/app-model/notification-list";
import { useMutation, useQuery } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { client, orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { notificationsQueryOptions } from "../api/notifications-query";

const INLINE = { errorShownInline: true } as const;

const change = (
  update: (list: NotificationList | undefined) => NotificationList | undefined
): void => {
  queryClient.setQueryData<NotificationList>(
    notificationsQueryOptions().queryKey,
    update
  );
};

export const refreshNotifications = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: orpc.notifications.key() });

const showUpdateError = (): void =>
  showToast({ text: m.notifications_update_error(), tone: "error" });

export const useNotifications = () => {
  const query = useQuery(notificationsQueryOptions());
  const notifications = query.data?.notifications ?? [];

  const restore = useMutation({
    mutationFn: (ids: readonly string[]) =>
      Promise.all(ids.map((id) => client.notifications.restore({ id }))),
    onError: showUpdateError,
    onSettled: refreshNotifications,
  });

  const offerUndo = (text: string, ids: readonly string[]) =>
    showToast({
      action: {
        label: m.notifications_undo(),
        onPress: () => restore.mutate(ids),
      },
      text,
      tone: "success",
    });

  const dismiss = useMutation({
    mutationFn: ({ id }: NotificationEntry) =>
      client.notifications.dismiss({ id }),
    onError: showUpdateError,
    onMutate: ({ id }) =>
      change((list) => withoutNotifications(list, new Set([id]))),
    onSettled: refreshNotifications,
    onSuccess: (_answer, { id }) =>
      offerUndo(m.notifications_dismissed(), [id]),
  });

  const dismissAll = useMutation({
    mutationFn: () => client.notifications.dismissAll(),
    onError: showUpdateError,
    onMutate: () => {
      const ids = notifications.map(({ id }) => id);

      change((list) => withoutNotifications(list, new Set(ids)));

      return ids;
    },
    onSettled: refreshNotifications,
    onSuccess: (_answer, _request, ids) =>
      offerUndo(m.notifications_dismissed_all(), ids),
  });

  const markRead = useMutation({
    meta: INLINE,
    mutationFn: ({ id }: NotificationEntry) =>
      client.notifications.markRead({ id }),
    onMutate: ({ id }) =>
      change((list) => withNotificationsRead(list, new Set([id]))),
    onSettled: refreshNotifications,
  });

  const markAllRead = useMutation({
    meta: INLINE,
    mutationFn: () => client.notifications.markAllRead(),
    onSuccess: () => change((list) => list && { ...list, unreadCount: 0 }),
  });

  return {
    dismiss: dismiss.mutate,
    dismissAll: dismissAll.mutate,
    markAllRead: markAllRead.mutate,
    markRead: markRead.mutate,
    notifications,
    query,
    unreadCount: query.data?.unreadCount ?? 0,
  };
};
