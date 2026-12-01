import type { SubscriptionProviderId } from "@freenary/api/assistant/subscription/providers";

import { orpc } from "@/shared/api";

const MODEL_LIST_STALE_MS = 5 * 60 * 1000;

export const assistantStatusQueryOptions = () =>
  orpc.assistant.getStatus.queryOptions();

export const subscriptionModelsQueryOptions = (
  provider: SubscriptionProviderId
) => ({
  ...orpc.assistant.listSubscriptionModels.queryOptions({
    input: { provider },
  }),
  retry: false,
  staleTime: MODEL_LIST_STALE_MS,
});
