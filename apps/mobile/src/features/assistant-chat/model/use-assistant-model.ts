import {
  resolveEffort,
  resolveModelChoice,
  SERVER_MODEL,
} from "@freenary/app-model/assistant-model-choice";
import {
  subscriptionChoiceOf,
  usableSubscriptionsOf,
} from "@freenary/app-model/assistant-subscription-choice";
import type { ReasoningEffort } from "@freenary/domain/assistant-subscription";
import { useQuery } from "@tanstack/react-query";

import {
  assistantStatusQueryOptions,
  SUBSCRIPTION_PROVIDER_NAMES,
  subscriptionModelsQueryOptions,
} from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";

import { useRememberedEffort, useRememberedModel } from "./remembered";

export interface AssistantModelState {
  effort: ReasoningEffort | null;
  efforts: readonly ReasoningEffort[];
  isMissing: boolean;
  isReady: boolean;
  place: string;
  selected: string | null;
}

const placeOf = (selected: string | null): string => {
  const subscription = subscriptionChoiceOf(selected);

  if (subscription !== null) {
    return m.assistant_model_subscription_group({
      product: SUBSCRIPTION_PROVIDER_NAMES[subscription.provider].product(),
    });
  }

  return selected === SERVER_MODEL
    ? m.assistant_model_server_group()
    : m.assistant_model_choose();
};

export const useAssistantModel = (): AssistantModelState => {
  const status = useQuery(assistantStatusQueryOptions());
  const rememberedModel = useRememberedModel();
  const rememberedEffort = useRememberedEffort();
  const connected =
    status.data === undefined
      ? null
      : usableSubscriptionsOf(status.data).map(({ provider }) => provider);

  const selected = resolveModelChoice(
    rememberedModel,
    status.data?.serverModel ?? null,
    null,
    connected
  );

  const subscription = subscriptionChoiceOf(selected);
  const models = useQuery(
    subscriptionModelsQueryOptions(subscription?.provider ?? null)
  );

  const model = models.data?.models.find(
    ({ id }) => id === subscription?.modelId
  );

  return {
    effort: resolveEffort(rememberedEffort, model),
    efforts: model?.efforts ?? [],
    isMissing: status.data !== undefined && selected === null,
    isReady: selected !== null && (subscription === null || !models.isPending),
    place: placeOf(selected),
    selected,
  };
};
