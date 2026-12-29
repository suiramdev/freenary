import type { SubscriptionProviderId } from "@freenary/domain/assistant-subscription";

import { m } from "@/paraglide/messages.js";

const ERRORS: Readonly<Record<string, () => string>> = {
  access_denied: m.assistant_subscription_error_access_denied,
  account_mismatch: m.assistant_subscription_error_account_mismatch,
  expired: m.assistant_subscription_error_expired,
  invalid_code: m.assistant_subscription_error_invalid_code,
  missing_code: m.assistant_subscription_error_missing_code,
  missing_scope: m.assistant_subscription_error_missing_scope,
  provider_unavailable: m.assistant_subscription_error_provider_unavailable,
  state_mismatch: m.assistant_subscription_error_state_mismatch,
  subscriptions_disabled: m.assistant_subscription_error_disabled,
};

export const subscriptionErrorText = (failure: Error): string =>
  (ERRORS[failure.message] ?? m.assistant_subscription_error_generic)();

export const SUBSCRIPTION_TEXTS = {
  anthropic: {
    label: m.assistant_subscription_paste_label_anthropic,
    placeholder: m.mobile_assistant_paste_code,
    plan: m.assistant_subscription_plan_anthropic,
    steps: m.assistant_subscription_steps_anthropic,
  },
  openai: {
    label: m.assistant_subscription_paste_label_openai,
    placeholder: m.mobile_assistant_paste_address,
    plan: m.assistant_subscription_plan_openai,
    steps: m.assistant_subscription_steps_openai,
  },
} satisfies Record<SubscriptionProviderId, Record<string, () => string>>;
