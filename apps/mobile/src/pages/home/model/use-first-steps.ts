import { useQuery } from "@tanstack/react-query";
import type { Href } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { authClient, orpc } from "@/shared/api";

import { useViewer } from "./use-viewer";

export interface FirstStep {
  href: Href;
  isDone: boolean;
  label: string;
}

const readPasskeyCount = async (): Promise<number> => {
  const { data: passkeys } = await authClient().$fetch<{ id: string }[]>(
    "/passkey/list-user-passkeys"
  );

  return passkeys?.length ?? 0;
};

export const useFirstSteps = (): FirstStep[] => {
  const viewer = useViewer();
  const connections = useQuery(
    orpc.bankConnection.listConnections.queryOptions()
  );

  const profile = useQuery(orpc.settings.getBudgetProfile.queryOptions());
  const passkeys = useQuery({
    meta: { errorShownInline: true },
    queryFn: readPasskeyCount,
    queryKey: ["session", "passkey-count"],
  });

  return [
    {
      href: "/connect-bank",
      isDone: (connections.data?.connections.length ?? 0) > 0,
      label: m.first_steps_connect_bank(),
    },
    {
      href: "/budget/edit",
      isDone: (profile.data?.lines.length ?? 0) > 0,
      label: m.first_steps_budgeting_profile(),
    },
    {
      href: "/settings/account",
      isDone: viewer?.hasTwoFactor === true || (passkeys.data ?? 0) > 0,
      label: m.first_steps_protect_account(),
    },
  ];
};
