import { m } from "@/paraglide/messages.js";
import { AuthRefused } from "@/shared/api";

const NO_ANSWER = 0;
const TOO_MANY_REQUESTS = 429;

type Texts = Readonly<Record<string, () => string>>;

const TWO_FACTOR_TEXTS: Texts = {
  CREDENTIAL_ACCOUNT_NOT_FOUND: m.settings_2fa_error_no_password,
  INVALID_BACKUP_CODE: m.settings_2fa_error_invalid_code,
  INVALID_CODE: m.settings_2fa_error_invalid_code,
  INVALID_PASSWORD: m.settings_2fa_error_wrong_password,
};

const LINKED_ACCOUNT_TEXTS: Texts = {
  FAILED_TO_UNLINK_LAST_ACCOUNT: m.settings_accounts_error_last_account,
  SESSION_NOT_FRESH: m.settings_accounts_error_session_not_fresh,
};

const API_KEY_TEXTS: Texts = {
  INVALID_NAME_LENGTH: m.settings_api_keys_error_name,
  KEY_NOT_FOUND: m.settings_api_keys_error_not_found,
  NAME_REQUIRED: m.settings_api_keys_error_name,
  SESSION_NOT_FRESH: m.settings_accounts_error_session_not_fresh,
};

const PASSWORD_TEXTS: Texts = {
  INVALID_PASSWORD: m.settings_password_error_wrong_current,
  PASSWORD_COMPROMISED: m.auth_error_password_compromised,
  PASSWORD_TOO_SHORT: m.auth_error_password_too_short_no_bound,
};

const refusalText =
  (texts: Texts, fallback: () => string) =>
  (failure: Error): string => {
    if (!(failure instanceof AuthRefused)) {
      return fallback();
    }

    if (failure.status === NO_ANSWER) {
      return m.mobile_connect_offline_title();
    }

    if (failure.status === TOO_MANY_REQUESTS) {
      return m.auth_error_rate_limited();
    }

    return (texts[failure.code ?? ""] ?? fallback)();
  };

export const twoFactorRefusal = refusalText(
  TWO_FACTOR_TEXTS,
  m.settings_2fa_error_generic
);

export const linkedAccountRefusal = refusalText(
  LINKED_ACCOUNT_TEXTS,
  m.settings_accounts_error_generic
);

export const apiKeyRefusal = refusalText(
  API_KEY_TEXTS,
  m.settings_api_keys_error_generic
);

export const passwordRefusal = refusalText(
  PASSWORD_TEXTS,
  m.settings_password_error_generic
);

export const sessionRefusal = refusalText({}, m.settings_sessions_revoke_error);

export const otherSessionsRefusal = refusalText(
  {},
  m.settings_sessions_revoke_others_error
);

export const nameRefusal = refusalText({}, m.settings_profile_save_error);
