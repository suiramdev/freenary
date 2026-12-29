import { useMutation } from "@tanstack/react-query";

import { refreshAccount } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { refreshSessions } from "../api/security-queries";

const INLINE = { errorShownInline: true };

interface TwoFactorSetup {
  readonly codes: readonly string[];
  readonly totpUri: string | null;
}

const startSetup = async (password: string): Promise<TwoFactorSetup> => {
  const enrolment = await askAuth((client) =>
    client.twoFactor.enable({ method: "totp", password })
  );

  if (enrolment.method !== "totp") {
    throw new Error("The server did not offer an authenticator app");
  }

  return { codes: enrolment.backupCodes, totpUri: enrolment.totpURI };
};

const replaceCodes = async (password: string): Promise<TwoFactorSetup> => {
  const { backupCodes } = await askAuth((client) =>
    client.twoFactor.generateBackupCodes({ password })
  );

  return { codes: backupCodes, totpUri: null };
};

export const useTwoFactorSetup = (purpose: "enable" | "regenerate") => {
  const starting = useMutation({
    meta: INLINE,
    mutationFn: purpose === "enable" ? startSetup : replaceCodes,
  });

  const verifying = useMutation({
    meta: INLINE,
    mutationFn: (code: string) =>
      askAuth((client) => client.twoFactor.verifyTotp({ code })),
    onSuccess: async () => {
      showToast({ text: m.settings_2fa_enabled_toast(), tone: "success" });
      await Promise.all([refreshAccount(), refreshSessions()]);
    },
  });

  return { setup: starting.data, starting, verifying };
};
