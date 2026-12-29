import { deviceSlugFromUserAgent } from "@freenary/app-model/user-agent-device";
import type { DeviceSlug } from "@freenary/app-model/user-agent-device";
import { useQuery } from "@tanstack/react-query";
import { Alert, Pressable, StyleSheet } from "react-native";
import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { ListRow, ListSection, Text } from "@/shared/ui";

import { sessionsQueryOptions } from "../api/security-queries";
import type { SignedInSession } from "../api/security-queries";
import { momentText } from "../lib/moment-text";
import { useSessionRevocation } from "../model/use-session-revocation";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";

const styles = StyleSheet.create({
  action: { justifyContent: "center", minHeight: 44 },
  pressed: { opacity: 0.6 },
});

const DEVICE_LABELS = {
  android: m.settings_sessions_device_android,
  chromebook: m.settings_sessions_device_chromebook,
  ipad: m.settings_sessions_device_ipad,
  iphone: m.settings_sessions_device_iphone,
  linux: m.settings_sessions_device_linux,
  mac: m.settings_sessions_device_mac,
  unknown: m.settings_sessions_device_unknown,
  windows: m.settings_sessions_device_windows,
} satisfies Record<DeviceSlug, () => string>;

const HANDHELD: ReadonlySet<DeviceSlug> = new Set([
  "android",
  "ipad",
  "iphone",
]);

const confirmRevokingOthers = (count: number, onConfirm: () => void): void => {
  Alert.alert(
    m.settings_sessions_revoke_others_title(),
    m.settings_sessions_revoke_others_description({ count }),
    [
      { style: "cancel", text: m.settings_cancel() },
      {
        onPress: onConfirm,
        style: "destructive",
        text: m.settings_sessions_revoke_others_confirm(),
      },
    ]
  );
};

const SessionRow = ({
  isRevoking,
  onRevoke,
  session,
}: {
  isRevoking: boolean;
  onRevoke: () => void;
  session: SignedInSession;
}) => {
  const { isCurrent } = session;
  const slug = deviceSlugFromUserAgent(session.userAgent);
  const device = DEVICE_LABELS[slug]();

  return (
    <ListRow
      detail={
        isCurrent
          ? m.mobile_devices_current({ moment: momentText(session.createdAt) })
          : m.mobile_devices_refreshed({
              moment: momentText(session.updatedAt),
            })
      }
      icon={HANDHELD.has(slug) ? "smartphone" : "laptop"}
      isBusy={isRevoking}
      label={device}
    >
      {isCurrent || isRevoking ? null : (
        <Pressable
          accessibilityLabel={m.settings_sessions_revoke_device({ device })}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onRevoke}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text tone="muted">{m.settings_sessions_revoke()}</Text>
        </Pressable>
      )}
    </ListRow>
  );
};

export const SessionsSection = () => {
  const query = useQuery(sessionsQueryOptions());
  const revocation = useSessionRevocation();

  if (query.data === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.settings_sessions_load_error()} />
    ) : (
      <LoadingRows label={m.settings_sessions_loading()} />
    );
  }

  const others = query.data
    .filter(({ isCurrent }) => !isCurrent)
    .toSorted((left, right) =>
      Temporal.Instant.compare(right.updatedAt, left.updatedAt)
    );

  return (
    <ListSection hasIcons title={m.settings_tab_sessions()}>
      {[...query.data.filter(({ isCurrent }) => isCurrent), ...others].map(
        (session) => (
          <SessionRow
            isRevoking={revocation.revokingToken === session.token}
            key={session.id}
            onRevoke={() => revocation.revoke(session.token)}
            session={session}
          />
        )
      )}
      {others.length > 0 ? (
        <ListRow
          isBusy={revocation.isRevokingOthers}
          label={m.settings_sessions_revoke_others()}
          onPress={() =>
            confirmRevokingOthers(others.length, revocation.revokeOthers)
          }
          tone="destructive"
        />
      ) : null}
    </ListSection>
  );
};
