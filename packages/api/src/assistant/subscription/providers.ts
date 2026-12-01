export const SUBSCRIPTION_PROVIDERS = ["openai", "anthropic"] as const;

export type SubscriptionProviderId = (typeof SUBSCRIPTION_PROVIDERS)[number];
