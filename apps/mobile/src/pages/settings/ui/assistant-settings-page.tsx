import type { ConnectedSubscription } from "@freenary/app-model/assistant-subscription-choice";
import { SUBSCRIPTION_PROVIDERS } from "@freenary/domain/assistant-subscription";
import type { SubscriptionProviderId } from "@freenary/domain/assistant-subscription";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { Alert } from "react-native";

import {
  assistantStatusQueryOptions,
  SUBSCRIPTION_PROVIDER_NAMES,
} from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";
import { orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { ListRow, ListScreen, ListSection } from "@/shared/ui";

import {
  SUBSCRIPTION_TEXTS,
  subscriptionErrorText,
} from "../lib/subscription-texts";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { MenuRow } from "./menu-row";

const SubscriptionRow = ({
  canConnect,
  connected,
  provider,
}: {
  canConnect: boolean;
  connected: ConnectedSubscription | undefined;
  provider: SubscriptionProviderId;
}) => {
  const router = useRouter();
  const product = SUBSCRIPTION_PROVIDER_NAMES[provider].product();
  const disconnecting = useMutation(
    orpc.assistant.disconnect.mutationOptions({
      onError: (failure) => {
        showToast({ text: subscriptionErrorText(failure), tone: "error" });
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: orpc.assistant.key() });
        showToast({
          text: m.assistant_subscription_disconnected_toast({ product }),
          tone: "success",
        });
      },
    })
  );

  const connect = () =>
    router.push({ params: { provider }, pathname: "/settings/subscription" });

  if (connected === undefined) {
    return (
      <ListRow
        accessory="chevron-right"
        detail={SUBSCRIPTION_TEXTS[provider].plan()}
        label={product}
        onPress={connect}
        value={m.settings_accounts_connect()}
      />
    );
  }

  const askToDisconnect = () => {
    Alert.alert(
      m.assistant_subscription_disconnect_title({ product }),
      m.assistant_subscription_disconnect_description(),
      [
        { style: "cancel", text: m.settings_cancel() },
        {
          onPress: () => disconnecting.mutate({ provider }),
          style: "destructive",
          text: m.assistant_subscription_disconnect(),
        },
      ]
    );
  };

  return (
    <MenuRow
      actions={[
        ...(canConnect
          ? [{ label: m.assistant_subscription_reconnect(), onPress: connect }]
          : []),
        {
          isDestructive: true,
          label: m.assistant_subscription_disconnect(),
          onPress: askToDisconnect,
        },
      ]}
      detail={
        connected.accountEmail === null
          ? m.assistant_subscription_connected()
          : m.assistant_subscription_connected_as({
              email: connected.accountEmail,
            })
      }
      isBusy={disconnecting.isPending}
      label={product}
    />
  );
};

export const AssistantSettingsPage = () => {
  const query = useQuery({
    ...assistantStatusQueryOptions(),
    meta: { errorShownInline: true },
  });

  const { data: status } = query;
  const rows = SUBSCRIPTION_PROVIDERS.flatMap((provider) => {
    const connected = status?.subscriptions.find(
      (subscription) => subscription.provider === provider
    );

    return status?.subscriptionsEnabled || connected
      ? [{ connected, provider }]
      : [];
  });

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_assistant() }} />
      <ListScreen>
        {query.isPending ? (
          <LoadingRows label={m.assistant_subscription_loading()} />
        ) : null}
        {query.isError && status === undefined ? (
          <LoadError query={query} title={m.mobile_assistant_load_error()} />
        ) : null}
        {status ? (
          <ListSection
            footer={
              status.subscriptionsEnabled
                ? m.mobile_assistant_note()
                : m.assistant_subscription_section_disabled_description()
            }
            title={m.assistant_subscription_section_title()}
          >
            {rows.map(({ connected, provider }) => (
              <SubscriptionRow
                canConnect={status.subscriptionsEnabled}
                connected={connected}
                key={provider}
                provider={provider}
              />
            ))}
          </ListSection>
        ) : null}
        {status?.serverModel ? (
          <ListSection
            footer={m.mobile_assistant_model_note()}
            title={m.settings_operator_assistant_title()}
          >
            <ListRow
              detail={m.mobile_assistant_model_by()}
              label={m.mobile_assistant_model()}
              value={status.serverModel}
            />
          </ListSection>
        ) : null}
      </ListScreen>
    </>
  );
};
