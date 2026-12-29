import { useMutation } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { refreshSessions } from "../api/security-queries";
import { otherSessionsRefusal, sessionRefusal } from "../lib/refusal-text";

export const useSessionRevocation = () => {
  const one = useMutation({
    mutationFn: (token: string) =>
      askAuth((client) => client.revokeSession({ token })),
    onError: (failure) => {
      showToast({ text: sessionRefusal(failure), tone: "error" });
    },
    onSuccess: async () => {
      await refreshSessions();
      showToast({ text: m.settings_sessions_revoked_toast(), tone: "success" });
    },
  });

  const others = useMutation({
    mutationFn: () => askAuth((client) => client.revokeOtherSessions()),
    onError: (failure) => {
      showToast({ text: otherSessionsRefusal(failure), tone: "error" });
    },
    onSuccess: async () => {
      await refreshSessions();
      showToast({
        text: m.settings_sessions_revoke_others_toast(),
        tone: "success",
      });
    },
  });

  return {
    isRevokingOthers: others.isPending,
    revoke: one.mutate,
    revokeOthers: () => others.mutate(),
    revokingToken: one.isPending ? one.variables : null,
  };
};
