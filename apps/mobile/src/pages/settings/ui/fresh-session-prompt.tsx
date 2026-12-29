import { useSyncExternalStore } from "react";

import { m } from "@/paraglide/messages.js";

import {
  confirmPassword,
  passwordPrompt,
  settlePasswordPrompt,
} from "../model/fresh-session";
import { PasswordForm } from "./password-form";

export const FreshSessionPrompt = () => {
  const settle = useSyncExternalStore(
    passwordPrompt.subscribe,
    passwordPrompt.get
  );

  // oxlint-disable-next-line systomic/no-conditional-overlay -- each opening starts a new form, and the system animates a modal it unmounts
  return settle === null ? null : (
    <PasswordForm
      confirmLabel={m.settings_reauth_confirm()}
      onClose={() => settlePasswordPrompt(false)}
      onConfirmed={() => settlePasswordPrompt(true)}
      request={confirmPassword}
      text={m.settings_reauth_description()}
      title={m.settings_reauth_title()}
    />
  );
};
