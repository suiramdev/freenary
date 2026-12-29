import type {
  ReasoningEffort,
  SubscriptionProviderId,
} from "@freenary/domain/assistant-subscription";

import { subscriptionChoiceOf } from "./assistant-subscription-choice";

export const SERVER_MODEL = "server";

export interface EffortOptions {
  defaultEffort: ReasoningEffort | null;
  efforts: readonly ReasoningEffort[];
}

export const resolveEffort = (
  remembered: string | null,
  model: EffortOptions | undefined
): ReasoningEffort | null =>
  model?.efforts.find((effort) => effort === remembered) ??
  model?.defaultEffort ??
  null;

export const isBrowserChoice = (choice: string | null): choice is string =>
  choice !== null &&
  choice !== SERVER_MODEL &&
  subscriptionChoiceOf(choice) === null;

export const resolveModelChoice = (
  remembered: string | null,
  serverModel: string | null,
  deviceDefault: string | null,
  connected: readonly SubscriptionProviderId[] | null = []
): string | null => {
  const subscription = subscriptionChoiceOf(remembered);

  if (subscription !== null && connected === null) {
    return null;
  }

  if (subscription !== null && connected?.includes(subscription.provider)) {
    return remembered;
  }

  if (isBrowserChoice(remembered)) {
    return remembered;
  }

  return serverModel === null ? deviceDefault : SERVER_MODEL;
};
