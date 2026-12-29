import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";

import { passkeyCountQueryOptions, refreshAccount } from "@/entities/session";
import type { SessionAccount } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { ListRow, ListSection } from "@/shared/ui";

import { refreshSessions } from "../api/security-queries";
import { openWebSettings } from "../lib/open-web";
import type { ProviderChoice } from "../lib/sign-in-providers";
import { useLinkedAccounts } from "../model/use-linked-accounts";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { MenuRow } from "./menu-row";
import { PasswordChangeForm } from "./password-change-form";
import { PasswordForm } from "./password-form";

const linkedNames = (providers: readonly ProviderChoice[]): string =>
  new Intl.ListFormat(getLocale()).format(
    providers.flatMap(({ label, linkedAccountId }) =>
      linkedAccountId === null ? [] : [label]
    )
  );

const PasskeysRow = () => {
  const { data: count } = useQuery(passkeyCountQueryOptions());

  return (
    <ListRow
      accessory="arrow-up-right"
      icon="fingerprint"
      label={m.mobile_settings_passkeys()}
      onPress={() => openWebSettings("account")}
      value={count === 0 ? m.mobile_settings_none() : count?.toString()}
    />
  );
};

const TwoFactorRow = ({ isOn }: { isOn: boolean }) => {
  const router = useRouter();
  const [isTurningOff, setIsTurningOff] = useState(false);

  if (!isOn) {
    return (
      <ListRow
        accessory="chevron-right"
        icon="shield-check"
        label={m.settings_2fa_title()}
        onPress={() => router.push("/settings/two-factor")}
        value={m.mobile_settings_off()}
      />
    );
  }

  const handleTurnedOff = async () => {
    setIsTurningOff(false);
    showToast({ text: m.settings_2fa_disabled_toast(), tone: "success" });
    await Promise.all([refreshAccount(), refreshSessions()]);
  };

  return (
    <>
      <MenuRow
        actions={[
          {
            label: m.settings_2fa_regenerate(),
            onPress: () =>
              router.push({
                params: { purpose: "regenerate" },
                pathname: "/settings/two-factor",
              }),
          },
          {
            isDestructive: true,
            label: m.settings_2fa_turn_off(),
            onPress: () => setIsTurningOff(true),
          },
        ]}
        icon="shield-check"
        label={m.settings_2fa_title()}
        value={m.mobile_settings_on()}
      />
      {/* oxlint-disable-next-line systomic/no-conditional-overlay -- each opening starts a new form, and the system animates a modal it unmounts */}
      {isTurningOff ? (
        <PasswordForm
          confirmLabel={m.settings_2fa_disable_confirm()}
          onClose={() => setIsTurningOff(false)}
          onConfirmed={() => {
            void handleTurnedOff();
          }}
          request={(password) =>
            askAuth((client) => client.twoFactor.disable({ password }))
          }
          text={m.settings_2fa_disable_description()}
          title={m.settings_2fa_disable_title()}
        />
      ) : null}
    </>
  );
};

export const SignInMethods = ({ account }: { account: SessionAccount }) => {
  const [isChanging, setIsChanging] = useState(false);
  const linked = useLinkedAccounts();
  const { hasPassword, providers, query } = linked;

  if (query.isPending) {
    return <LoadingRows label={m.settings_accounts_loading()} />;
  }

  if (hasPassword === undefined) {
    return <LoadError query={query} title={m.settings_accounts_load_error()} />;
  }

  return (
    <>
      <ListSection
        footer={
          hasPassword
            ? m.settings_tab_sign_in_description()
            : m.settings_password_none()
        }
        hasIcons
        title={m.settings_tab_sign_in()}
      >
        {hasPassword ? (
          <ListRow
            accessory="chevron-right"
            icon="key"
            label={m.settings_accounts_password()}
            onPress={() => setIsChanging(true)}
            value={m.mobile_settings_change()}
          />
        ) : null}
        <PasskeysRow />
        {hasPassword ? <TwoFactorRow isOn={account.hasTwoFactor} /> : null}
        {providers.length > 0 ? (
          <MenuRow
            actions={providers.map((provider) => ({
              isDestructive: provider.linkedAccountId !== null,
              label:
                provider.linkedAccountId === null
                  ? m.settings_accounts_connect_provider({
                      provider: provider.label,
                    })
                  : m.settings_accounts_disconnect_provider({
                      provider: provider.label,
                    }),
              onPress: () =>
                provider.linkedAccountId === null
                  ? linked.connect(provider.providerId)
                  : linked.askToDisconnect(provider),
            }))}
            icon="link"
            isBusy={linked.isBusy}
            label={m.settings_accounts_title()}
            value={linkedNames(providers) || m.mobile_settings_none_account()}
          />
        ) : null}
      </ListSection>
      {/* oxlint-disable-next-line systomic/no-conditional-overlay -- each opening starts a new form, and the system animates a modal it unmounts */}
      {isChanging ? (
        <PasswordChangeForm onClose={() => setIsChanging(false)} />
      ) : null}
    </>
  );
};
