import {
  MINIMUM_SERVER_VERSION,
  serverCompatibility,
} from "@freenary/domain/mobile-app";
import type { ServerVersion } from "@freenary/domain/mobile-app";
import { useMutation, useQuery } from "@tanstack/react-query";
import { nativeApplicationVersion } from "expo-application";
import { Stack } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { Alert } from "react-native";

import { changeServer } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import {
  eraseOfflineCopy,
  OFFLINE_COPY_DAYS,
  orpc,
  parseServerAddress,
  server,
  serverHost,
  useIsServerReachable,
} from "@/shared/api";
import { RELEASES_URL, UPDATE_GUIDE_URL } from "@/shared/config";
import { showToast } from "@/shared/lib/toast";
import { Banner, ListRow, ListScreen, ListSection } from "@/shared/ui";

import { openWebApp } from "../lib/open-web";
import { ServicesSection } from "./services-section";

const APP_VERSION = nativeApplicationVersion ?? "";

const CompatibilityBanner = ({ version }: { version: ServerVersion }) => {
  const compatibility = serverCompatibility(APP_VERSION, version);

  if (compatibility === "compatible") {
    return null;
  }

  const isServerOld = compatibility === "server-too-old";

  return (
    <Banner
      action={{
        label: isServerOld
          ? m.mobile_connect_server_old_action()
          : m.mobile_connect_app_old_action(),
        onPress: () => {
          void openBrowserAsync(isServerOld ? UPDATE_GUIDE_URL : RELEASES_URL);
        },
      }}
      text={
        isServerOld
          ? m.mobile_connect_server_old_text({
              minimum: MINIMUM_SERVER_VERSION,
              version: version.version ?? "",
            })
          : m.mobile_connect_app_old_text({
              minimum: version.minimumAppVersion,
              version: APP_VERSION,
            })
      }
      title={
        isServerOld
          ? m.mobile_connect_server_old_title()
          : m.mobile_connect_app_old_title()
      }
      tone="warning"
    />
  );
};

const AddressSection = ({
  version,
}: {
  version: ServerVersion | undefined;
}) => {
  const url = server.url() ?? "";
  const address = parseServerAddress(url);
  const isEncrypted = address.kind === "valid" && address.encrypted;

  return (
    <ListSection
      footer={isEncrypted ? undefined : m.mobile_connect_http_text()}
    >
      <ListRow label={m.mobile_server_address()} value={serverHost(url)} />
      <ListRow
        label={m.mobile_server_connection()}
        value={
          isEncrypted
            ? m.mobile_server_encrypted()
            : m.mobile_server_not_encrypted()
        }
      />
      <ListRow
        label={m.mobile_server_version()}
        value={version?.version ?? m.mobile_server_version_unknown()}
      />
      <ListRow label={m.mobile_server_app_version()} value={APP_VERSION} />
      <ListRow
        accessory="arrow-up-right"
        label={m.mobile_server_open_web()}
        onPress={openWebApp}
      />
    </ListSection>
  );
};

const SavedCopySection = () => {
  const clearing = useMutation({
    mutationFn: eraseOfflineCopy,
    onError: () => {
      showToast({ text: m.mobile_server_copy_error(), tone: "error" });
    },
    onSuccess: () => {
      showToast({ text: m.mobile_server_copy_cleared(), tone: "success" });
    },
  });

  return (
    <ListSection
      footer={m.mobile_server_copy_note({ count: OFFLINE_COPY_DAYS })}
      title={m.mobile_server_copy_title()}
    >
      <ListRow
        isBusy={clearing.isPending}
        label={m.mobile_server_copy_clear()}
        onPress={() => clearing.mutate()}
        tone="tint"
      />
    </ListSection>
  );
};

const ChangeServerSection = () => {
  const isReachable = useIsServerReachable();
  const leaving = useMutation({
    mutationFn: () => changeServer({ isWarned: !isReachable }),
  });

  const askToLeave = () => {
    Alert.alert(
      m.mobile_server_change_title(),
      isReachable
        ? m.mobile_server_change_text()
        : m.mobile_sign_out_offline_text(),
      [
        { style: "cancel", text: m.settings_cancel() },
        {
          onPress: () => leaving.mutate(),
          style: "destructive",
          text: m.mobile_server_change(),
        },
      ]
    );
  };

  return (
    <ListSection>
      <ListRow
        isBusy={leaving.isPending}
        label={m.mobile_server_change()}
        onPress={askToLeave}
        tone="destructive"
      />
    </ListSection>
  );
};

export const ServerSettingsPage = () => {
  const inline = { errorShownInline: true };
  const { data: version } = useQuery({
    ...orpc.instance.version.queryOptions(),
    meta: inline,
  });

  const { data: status } = useQuery({
    ...orpc.instance.status.queryOptions(),
    meta: inline,
  });

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_server() }} />
      <ListScreen>
        {version ? <CompatibilityBanner version={version} /> : null}
        <AddressSection version={version} />
        <SavedCopySection />
        {status?.isOperator ? <ServicesSection /> : null}
        <ChangeServerSection />
      </ListScreen>
    </>
  );
};
