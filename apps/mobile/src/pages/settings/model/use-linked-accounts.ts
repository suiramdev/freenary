import { useMutation, useQuery } from "@tanstack/react-query";
import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";
import { askAuth, orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import {
  linkedAccountsQueryOptions,
  refreshLinkedAccounts,
} from "../api/security-queries";
import { linkedAccountRefusal } from "../lib/refusal-text";
import { PASSWORD_PROVIDER, providerChoices } from "../lib/sign-in-providers";
import type { ProviderChoice } from "../lib/sign-in-providers";
import { withFreshSession } from "./fresh-session";

const showRefusal = (failure: Error): void => {
  showToast({ text: linkedAccountRefusal(failure), tone: "error" });
};

export const useLinkedAccounts = () => {
  const accounts = useQuery(linkedAccountsQueryOptions());
  const { data: capabilities } = useQuery(
    orpc.auth.capabilities.queryOptions()
  );

  const connecting = useMutation({
    mutationFn: (provider: string) =>
      withFreshSession(() =>
        askAuth((client) => client.linkSocial({ callbackURL: "/", provider }))
      ),
    onError: showRefusal,
    onSettled: refreshLinkedAccounts,
  });

  const disconnecting = useMutation({
    mutationFn: (accountId: string) =>
      withFreshSession(() =>
        askAuth((client) => client.unlinkAccount({ accountId }))
      ),
    onError: showRefusal,
    onSuccess: async (answer) => {
      await refreshLinkedAccounts();

      if (answer !== null) {
        showToast({
          text: m.settings_accounts_disconnected_toast(),
          tone: "success",
        });
      }
    },
  });

  const askToDisconnect = ({ label, linkedAccountId }: ProviderChoice) => {
    if (linkedAccountId === null) {
      return;
    }

    Alert.alert(
      m.settings_accounts_disconnect_title({ provider: label }),
      m.settings_accounts_disconnect_description(),
      [
        { style: "cancel", text: m.settings_cancel() },
        {
          onPress: () => disconnecting.mutate(linkedAccountId),
          style: "destructive",
          text: m.settings_accounts_disconnect_confirm(),
        },
      ]
    );
  };

  return {
    askToDisconnect,
    connect: connecting.mutate,
    hasPassword: accounts.data?.some(
      ({ providerId }) => providerId === PASSWORD_PROVIDER
    ),
    isBusy: connecting.isPending || disconnecting.isPending,
    providers: providerChoices(accounts.data ?? [], capabilities?.oauth ?? []),
    query: accounts,
  };
};
