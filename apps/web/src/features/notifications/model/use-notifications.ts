import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import {
  withNotificationsRead,
  withoutNotifications,
} from "@freenary/app-model/notification-list";
import type { NotificationList } from "@freenary/app-model/notification-list";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";

import {
  notificationsQueryKey,
  notificationsQueryOptions,
} from "../api/notifications-query";

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const query = useQuery(notificationsQueryOptions());
  const listKey = notificationsQueryOptions().queryKey;

  const patch = (
    change: (list: NotificationList | undefined) => NotificationList | undefined
  ) => queryClient.setQueryData<NotificationList>(listKey, change);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: notificationsQueryKey() });

  const restore = useMutation({
    meta: { errorShownInline: true },
    mutationFn: (ids: readonly string[]) =>
      Promise.all(ids.map((id) => client.notifications.restore({ id }))),
    onError: () => toast.error(m.notifications_update_error()),
    onSettled: refresh,
  });

  const offerUndo = (message: string, ids: readonly string[]) =>
    toast(message, {
      action: {
        label: m.notifications_undo(),
        onClick: () => restore.mutate(ids),
      },
    });

  const dismiss = useMutation({
    meta: { errorShownInline: true },
    mutationFn: (notification: NotificationEntry) =>
      client.notifications.dismiss({ id: notification.id }),
    onError: () => toast.error(m.notifications_update_error()),
    onMutate: (notification) => {
      patch((list) => withoutNotifications(list, new Set([notification.id])));
    },
    onSettled: refresh,
    onSuccess: (_answer, notification) =>
      offerUndo(m.notifications_dismissed(), [notification.id]),
  });

  const dismissAll = useMutation({
    meta: { errorShownInline: true },
    mutationFn: () => client.notifications.dismissAll(),
    onError: () => toast.error(m.notifications_update_error()),
    onMutate: () => {
      const ids = (query.data?.notifications ?? []).map(
        (notification) => notification.id
      );

      patch((list) => withoutNotifications(list, new Set(ids)));

      return ids;
    },
    onSettled: refresh,
    onSuccess: (_answer, _request, ids) =>
      offerUndo(m.notifications_dismissed_all(), ids),
  });

  const markRead = useMutation({
    meta: { errorShownInline: true },
    mutationFn: (notification: NotificationEntry) =>
      client.notifications.markRead({ id: notification.id }),
    onMutate: (notification) => {
      patch((list) => withNotificationsRead(list, new Set([notification.id])));
    },
    onSettled: refresh,
  });

  const markAllRead = useMutation({
    meta: { errorShownInline: true },
    mutationFn: () => client.notifications.markAllRead(),
    onSuccess: () => {
      patch((list) => list && { ...list, unreadCount: 0 });
    },
  });

  return {
    dismiss: dismiss.mutate,
    dismissAll: () => dismissAll.mutate(),
    load: {
      handleRetry: () => {
        void query.refetch();
      },
      isError: query.isError,
      isPending: query.isPending,
      isRetrying: query.isFetching,
    },
    markAllRead: () => markAllRead.mutate(),
    markRead: markRead.mutate,
    notifications: query.data?.notifications ?? [],
    refresh,
    unreadCount: query.data?.unreadCount ?? 0,
  };
};
