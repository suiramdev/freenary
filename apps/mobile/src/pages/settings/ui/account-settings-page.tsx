import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";

import { accountQueryOptions } from "@/entities/session";
import type { SessionAccount } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { ListRow, ListScreen, ListSection, OfflineBanner } from "@/shared/ui";

import { FreshSessionPrompt } from "./fresh-session-prompt";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { NameForm } from "./name-form";
import type { NamePart } from "./name-form";
import { SignInMethods } from "./sign-in-methods";

const ProfileSection = ({ account }: { account: SessionAccount }) => {
  const [edited, setEdited] = useState<NamePart | null>(null);

  return (
    <>
      <ListSection
        footer={m.mobile_settings_name_note()}
        title={m.settings_tab_profile()}
      >
        <ListRow
          accessory="chevron-right"
          label={m.settings_profile_first_name_label()}
          onPress={() => setEdited("firstName")}
          value={account.firstName}
        />
        <ListRow
          accessory="chevron-right"
          label={m.settings_profile_last_name_label()}
          onPress={() => setEdited("lastName")}
          value={account.lastName}
        />
        <ListRow label={m.mobile_settings_email()} value={account.email} />
      </ListSection>
      {/* oxlint-disable-next-line systomic/no-conditional-overlay -- each opening starts a new form, and the system animates a modal it unmounts */}
      {edited === null ? null : (
        <NameForm
          account={account}
          onClose={() => setEdited(null)}
          part={edited}
        />
      )}
    </>
  );
};

export const AccountSettingsPage = () => {
  const query = useQuery(accountQueryOptions());
  const { data: account } = query;

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_account() }} />
      <ListScreen>
        <OfflineBanner loadedAt={query.dataUpdatedAt} />
        {account ? (
          <>
            <ProfileSection account={account} />
            <SignInMethods account={account} />
          </>
        ) : null}
        {query.isPending ? (
          <LoadingRows label={m.settings_accounts_loading()} />
        ) : null}
        {query.isError && !account ? (
          <LoadError query={query} title={m.settings_accounts_load_error()} />
        ) : null}
      </ListScreen>
      <FreshSessionPrompt />
    </>
  );
};
