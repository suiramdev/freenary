import { formatInstant, instantOf } from "@freenary/app-model/date-boundary";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { dashboardQueryOptions } from "@/entities/dashboard";
import type { Dashboard } from "@/entities/dashboard";
import { useSyncAccounts } from "@/features/account-sync";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import {
  Banner,
  Button,
  LinkAction,
  OfflineBanner,
  Skeleton,
  Text,
} from "@/shared/ui";
import { DashboardWidgets, useOverview, useToday } from "@/widgets/dashboard";

import { isDashboardNotFoundError } from "../model/is-dashboard-not-found-error";
import { ChangeDashboardBar } from "./change-dashboard-bar";
import { DashboardHeader } from "./dashboard-header";
import { RenameDashboardDialog } from "./rename-dashboard-dialog";

const BAR_ROOM = 88;
const BAR_GAP = 8;

const UNTITLED = { headerLargeTitle: true, title: "" } as const;

const TIME_FORMAT: Intl.DateTimeFormatOptions = {
  hour: "numeric",
  minute: "2-digit",
};

const styles = StyleSheet.create({
  bar: {
    bottom: 0,
    left: 0,
    paddingHorizontal: 16,
    position: "absolute",
    right: 0,
  },
  content: { gap: 16, paddingHorizontal: 16, paddingTop: 4 },
  meta: {
    alignItems: "center",
    columnGap: 6,
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 4,
  },
  missing: { flex: 1, gap: 12, justifyContent: "center", padding: 24 },
  screen: { flex: 1 },
  stats: { flexDirection: "row", gap: 12 },
});

const DashboardSkeleton = () => (
  <View
    accessibilityLabel={m.dashboard_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.content}
  >
    <Skeleton height={16} width="55%" />
    <View style={styles.stats}>
      <Skeleton height={110} radius={22} style={styles.screen} />
      <Skeleton height={110} radius={22} style={styles.screen} />
    </View>
    <Skeleton height={260} radius={22} />
    <Skeleton height={240} radius={22} />
  </View>
);

const MissingDashboard = () => {
  const router = useRouter();

  return (
    <View style={styles.missing}>
      <Stack.Screen options={UNTITLED} />
      <Text accessibilityRole="header" size="title" weight="bold">
        {m.dashboard_missing_title()}
      </Text>
      <Text tone="muted">{m.dashboard_missing_description()}</Text>
      <Button
        label={m.dashboard_missing_home()}
        onPress={() => router.dismissTo("/")}
        variant="secondary"
      />
    </View>
  );
};

const DashboardMeta = ({ conversationId }: { conversationId?: string }) => {
  const router = useRouter();
  const { data: overview } = useOverview();
  const balancesAt = overview?.netWorth.balancesAt;
  const updated = balancesAt
    ? m.dashboard_updated({
        time: formatInstant(
          new Intl.DateTimeFormat(getLocale(), TIME_FORMAT),
          instantOf(balancesAt)
        ),
      })
    : null;

  return (
    <View style={styles.meta}>
      {updated === null ? null : (
        <Text size="small" tabular tone="muted">
          {conversationId === undefined ? updated : `${updated} ·`}
        </Text>
      )}
      {conversationId === undefined ? null : (
        <LinkAction
          label={m.dashboard_change_open_chat()}
          onPress={() =>
            router.push({
              params: { id: conversationId },
              pathname: "/conversation/[id]",
            })
          }
        />
      )}
    </View>
  );
};

const LoadedDashboard = ({
  dashboard: { conversation, id, title, widgets },
  loadedAt,
}: {
  dashboard: Dashboard;
  loadedAt: number;
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { isSyncing, sync } = useSyncAccounts();
  const [isRenaming, setIsRenaming] = useState(false);

  const refreshDashboards = () =>
    queryClient.invalidateQueries({ queryKey: orpc.dashboards.key() });

  const rename = useMutation(
    orpc.dashboards.update.mutationOptions({
      onSuccess: async () => {
        await refreshDashboards();
        setIsRenaming(false);
      },
    })
  );

  const remove = useMutation(
    orpc.dashboards.delete.mutationOptions({
      onSuccess: () => {
        router.back();
        void queryClient.invalidateQueries({
          queryKey: orpc.dashboards.list.key(),
        });
      },
    })
  );

  const handleAsk = (question: string) =>
    router.push({
      params: { id: "new", prompt: question },
      pathname: "/conversation/[id]",
    });

  const handleDelete = () =>
    Alert.alert(
      m.dashboard_delete_title({ title }),
      m.dashboard_delete_description(),
      [
        { style: "cancel", text: m.mobile_dashboard_rename_cancel() },
        {
          onPress: () => remove.mutate({ dashboardId: id }),
          style: "destructive",
          text: m.dashboard_delete_confirm(),
        },
      ]
    );

  return (
    <View style={styles.screen}>
      <DashboardHeader
        isSyncing={isSyncing}
        onDelete={handleDelete}
        onRename={() => setIsRenaming(true)}
        onSync={() => sync({ force: true })}
        title={title}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: BAR_ROOM + insets.bottom },
        ]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      >
        <DashboardMeta conversationId={conversation?.id} />
        <OfflineBanner loadedAt={loadedAt} />
        <DashboardWidgets onAsk={handleAsk} today={today} widgets={widgets} />
      </ScrollView>
      <KeyboardStickyView
        offset={{ closed: 0, opened: insets.bottom }}
        style={[styles.bar, { paddingBottom: insets.bottom + BAR_GAP }]}
      >
        <ChangeDashboardBar
          conversationId={conversation?.id ?? null}
          dashboardId={id}
        />
      </KeyboardStickyView>
      <RenameDashboardDialog
        isOpen={isRenaming}
        isSaving={rename.isPending}
        onClose={() => setIsRenaming(false)}
        onRename={(name) => rename.mutate({ dashboardId: id, title: name })}
        title={title}
      />
    </View>
  );
};

export const DashboardPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dashboard = useQuery({
    ...dashboardQueryOptions(id),
    meta: { errorShownInline: true },
  });

  if (isDashboardNotFoundError(dashboard.error)) {
    return <MissingDashboard />;
  }

  if (dashboard.data) {
    return (
      <LoadedDashboard
        dashboard={dashboard.data}
        key={id}
        loadedAt={dashboard.dataUpdatedAt}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={UNTITLED} />
      {dashboard.isError ? (
        <Banner
          action={{
            label: m.home_retry(),
            loading: dashboard.isFetching,
            onPress: () => {
              void dashboard.refetch();
            },
          }}
          text={m.dashboard_load_error_description()}
          title={m.dashboard_load_error_title()}
          tone="error"
        />
      ) : (
        <DashboardSkeleton />
      )}
    </ScrollView>
  );
};
