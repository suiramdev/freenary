import { localDayOf } from "@freenary/app-model/calendar-day";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { ListRow, ListSection } from "@/shared/ui";

import { apiKeysQueryOptions, refreshApiKeys } from "../api/security-queries";
import type { ApiKey } from "../api/security-queries";
import { momentText } from "../lib/moment-text";
import { apiKeyRefusal } from "../lib/refusal-text";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";

const keyName = ({ name }: ApiKey): string =>
  name?.trim() || m.settings_api_keys_unnamed();

const keyDetails = ({ expiresAt, lastRequest }: ApiKey): string =>
  m.mobile_devices_key_details({
    expiry:
      expiresAt === null
        ? m.mobile_devices_key_never_expires()
        : m.mobile_devices_key_expires({
            date: localDayOf(expiresAt).toLocaleString(getLocale(), {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          }),
    used:
      lastRequest === null
        ? m.settings_api_keys_never_used()
        : m.mobile_devices_key_used({ moment: momentText(lastRequest) }),
  });

const confirmRevoking = (apiKey: ApiKey, onConfirm: () => void): void => {
  const warning = m.settings_api_keys_revoke_description();

  Alert.alert(
    m.settings_api_keys_revoke_title({ key: keyName(apiKey) }),
    apiKey.start === null ? warning : `${apiKey.start}…\n\n${warning}`,
    [
      { style: "cancel", text: m.settings_cancel() },
      {
        onPress: onConfirm,
        style: "destructive",
        text: m.settings_api_keys_revoke_confirm(),
      },
    ]
  );
};

export const ApiKeysSection = () => {
  const router = useRouter();
  const query = useQuery(apiKeysQueryOptions());
  const revoking = useMutation({
    mutationFn: (keyId: string) =>
      askAuth((client) => client.apiKey.delete({ keyId })),
    onError: (failure) => {
      showToast({ text: apiKeyRefusal(failure), tone: "error" });
    },
    onSuccess: async () => {
      await refreshApiKeys();
      showToast({ text: m.settings_api_keys_revoked_toast(), tone: "success" });
    },
  });

  if (query.data === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.settings_api_keys_load_error()} />
    ) : (
      <LoadingRows label={m.settings_api_keys_loading()} />
    );
  }

  return (
    <ListSection
      footer={m.mobile_devices_key_note()}
      hasIcons={query.data.length > 0}
      title={m.settings_tab_api_keys()}
    >
      {query.data.map((apiKey) => (
        <ListRow
          accessory="chevron-right"
          detail={keyDetails(apiKey)}
          icon="key"
          isBusy={revoking.isPending && revoking.variables === apiKey.id}
          key={apiKey.id}
          label={keyName(apiKey)}
          onPress={() =>
            confirmRevoking(apiKey, () => revoking.mutate(apiKey.id))
          }
        />
      ))}
      <ListRow
        label={m.settings_api_keys_create()}
        onPress={() => router.push("/settings/new-api-key")}
        tone="tint"
      />
    </ListSection>
  );
};
