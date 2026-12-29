import { todayLocal } from "@freenary/app-model/calendar-day";
import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import { useRouter } from "expo-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import {
  refreshNotifications,
  useNotifications,
} from "@/features/notifications";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import {
  Banner,
  GroupedRow,
  OfflineBanner,
  SheetHeader,
  Skeleton,
  Text,
} from "@/shared/ui";

import {
  notificationSectionsOf,
  shownRowKey,
} from "../model/notification-sections";
import { BundleRow } from "./bundle-row";
import { NoNotifications } from "./no-notifications";
import { NotificationRow } from "./notification-row";
import { NotificationsHeader } from "./notifications-header";

const TEXT_INSET = 68;
const LOADING_HEIGHT = 240;
const NONE_EXPANDED: ReadonlySet<string> = new Set();

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  hint: { paddingHorizontal: 16, paddingTop: 10 },
});

const useReadOnceSeen = ({
  markAllRead,
  query,
  unreadCount,
}: Pick<
  ReturnType<typeof useNotifications>,
  "markAllRead" | "query" | "unreadCount"
>) => {
  const isMarked = useRef(false);
  const hasUnseen = unreadCount > 0 && !query.isFetching;
  const mark = useEffectEvent(() => {
    if (!isMarked.current) {
      isMarked.current = true;
      markAllRead();
    }
  });

  useEffect(() => {
    if (hasUnseen) {
      mark();
    }
  }, [hasUnseen]);

  useEffect(
    () => () => {
      void refreshNotifications();
    },
    []
  );
};

export const NotificationsPage = () => {
  const router = useRouter();
  const colors = useColors();
  const today = todayLocal();
  const center = useNotifications();
  const { dismiss, dismissAll, markRead, notifications, query } = center;
  const [expanded, setExpanded] = useState(NONE_EXPANDED);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const sections = notificationSectionsOf(notifications, expanded);

  useReadOnceSeen(center);

  const refresh = async () => {
    setIsRefreshing(true);
    await query.refetch();
    setIsRefreshing(false);
  };

  const toggle = (key: string) => {
    const changed = new Set(expanded);

    if (!changed.delete(key)) {
      changed.add(key);
    }

    setExpanded(changed);
  };

  const open = (notification: NotificationEntry) => {
    if (!notification.isRead) {
      markRead(notification);
    }

    const id =
      notification.income?.transactionId ??
      notification.payment?.transactionId ??
      null;

    router.back();

    if (notification.type === "transactions_to_check") {
      router.push("/to-check");
    } else if (id === null) {
      showTransactions({});
    } else {
      router.push({ params: { id }, pathname: "/transaction/[id]" });
    }
  };

  const empty = () => {
    if (query.data) {
      return <NoNotifications />;
    }

    return query.isError ? (
      <Banner
        action={{
          label: m.notifications_retry(),
          loading: query.isFetching,
          onPress: () => {
            void query.refetch();
          },
        }}
        title={m.notifications_error()}
        tone="error"
      />
    ) : (
      <View
        accessibilityLabel={m.notifications_loading()}
        accessibilityState={{ busy: true }}
        accessible
      >
        <Skeleton height={LOADING_HEIGHT} radius={22} />
      </View>
    );
  };

  return (
    <>
      <SheetHeader title={m.notifications_title()} />
      <SectionList
        ListEmptyComponent={empty()}
        ListFooterComponent={
          sections.length > 0 ? (
            <Text size="footnote" style={styles.hint} tone="muted">
              {m.mobile_notifications_hint()}
            </Text>
          ) : undefined
        }
        ListHeaderComponent={<OfflineBanner loadedAt={query.dataUpdatedAt} />}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={shownRowKey}
        onRefresh={() => {
          void refresh();
        }}
        refreshing={isRefreshing}
        renderItem={({ index, item: row, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            separatorInset={TEXT_INSET}
          >
            {row.kind === "bundle" ? (
              <BundleRow
                isExpanded={row.isExpanded}
                notifications={row.notifications}
                onToggle={() => toggle(row.key)}
              />
            ) : (
              <NotificationRow
                notification={row.notification}
                onDismiss={() => dismiss(row.notification)}
                onOpen={() => open(row.notification)}
                today={today}
              />
            )}
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <NotificationsHeader
            isRead={section.isRead}
            onDismissAll={
              section.isRead === sections[0]?.isRead
                ? () => dismissAll()
                : undefined
            }
          />
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
