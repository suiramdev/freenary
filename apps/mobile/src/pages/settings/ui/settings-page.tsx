import { showsSubscriptionSettings } from "@freenary/app-model/assistant-subscription-choice";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { Alert } from "react-native";

import { assistantStatusQueryOptions } from "@/entities/assistant-subscription";
import { signOut } from "@/entities/session";
import { useConnections } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { server, serverHost, useIsServerReachable } from "@/shared/api";
import { useColors } from "@/shared/theme";
import { ListRow, ListScreen, ListSection } from "@/shared/ui";

const SignOutSection = () => {
  const isReachable = useIsServerReachable();
  const leaving = useMutation({
    mutationFn: () => signOut({ isWarned: !isReachable }),
  });

  const askToSignOut = () => {
    Alert.alert(
      m.mobile_sign_out_title(),
      isReachable ? m.mobile_sign_out_text() : m.mobile_sign_out_offline_text(),
      [
        { style: "cancel", text: m.settings_cancel() },
        {
          onPress: () => leaving.mutate(),
          style: "destructive",
          text: m.settings_sessions_revoke(),
        },
      ]
    );
  };

  return (
    <ListSection>
      <ListRow
        isBusy={leaving.isPending}
        label={m.settings_sessions_revoke()}
        onPress={askToSignOut}
        testID="sign-out"
        tone="destructive"
      />
    </ListSection>
  );
};

export const SettingsPage = () => {
  const router = useRouter();
  const { category } = useColors();
  const { connections } = useConnections();
  const { data: assistant } = useQuery({
    ...assistantStatusQueryOptions(),
    meta: { errorShownInline: true },
  });

  const hasAssistant =
    showsSubscriptionSettings(assistant) || assistant?.serverModel !== null;

  return (
    <>
      <Stack.Screen options={{ title: m.nav_settings() }} />
      <ListScreen>
        <ListSection hasIcons title={m.settings_nav_group_you()}>
          <ListRow
            accessory="chevron-right"
            icon="user"
            iconColor={category.blue}
            label={m.settings_tab_account()}
            onPress={() => router.push("/settings/account")}
          />
          <ListRow
            accessory="chevron-right"
            icon="laptop"
            iconColor={category.purple}
            label={m.settings_tab_devices()}
            onPress={() => router.push("/settings/devices")}
          />
          <ListRow
            accessory="chevron-right"
            icon="palette"
            iconColor={category.pink}
            label={m.settings_tab_preferences()}
            onPress={() => router.push("/settings/preferences")}
          />
        </ListSection>
        <ListSection hasIcons title={m.settings_nav_group_money()}>
          <ListRow
            accessory="chevron-right"
            icon="landmark"
            iconColor={category.blue}
            label={m.settings_tab_banks()}
            onPress={() => router.push("/settings/banks")}
            value={
              connections.length > 0 ? connections.length.toString() : undefined
            }
          />
          <ListRow
            accessory="chevron-right"
            icon="wallet"
            iconColor={category.green}
            label={m.settings_tab_budget_categories()}
            onPress={() => router.push("/settings/budget")}
          />
        </ListSection>
        <ListSection hasIcons title={m.settings_nav_group_more()}>
          {hasAssistant ? (
            <ListRow
              accessory="chevron-right"
              icon="bot"
              iconColor={category.purple}
              label={m.settings_tab_assistant()}
              onPress={() => router.push("/settings/assistant")}
            />
          ) : null}
          <ListRow
            accessory="chevron-right"
            icon="archive"
            iconColor={category.green}
            label={m.settings_tab_data()}
            onPress={() => router.push("/settings/data")}
          />
          <ListRow
            accessory="chevron-right"
            icon="server"
            iconColor={category.grey}
            label={m.settings_tab_server()}
            onPress={() => router.push("/settings/server")}
            value={serverHost(server.url() ?? "")}
          />
        </ListSection>
        <SignOutSection />
      </ListScreen>
    </>
  );
};
