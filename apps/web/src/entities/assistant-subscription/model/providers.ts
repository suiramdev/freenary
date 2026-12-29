import type { SubscriptionProviderId } from "@freenary/domain/assistant-subscription";

import { m } from "@/paraglide/messages.js";

interface ProviderNames {
  company: () => string;
  product: () => string;
}

export const SUBSCRIPTION_PROVIDER_NAMES = {
  anthropic: {
    company: m.assistant_subscription_company_anthropic,
    product: m.assistant_subscription_product_anthropic,
  },
  openai: {
    company: m.assistant_subscription_company_openai,
    product: m.assistant_subscription_product_openai,
  },
} satisfies Record<SubscriptionProviderId, ProviderNames>;
