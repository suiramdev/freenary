import { SERVER_MODEL } from "@freenary/app-model/assistant-model-choice";
import {
  subscriptionChoiceId,
  usableSubscriptionsOf,
} from "@freenary/app-model/assistant-subscription-choice";
import type { ReasoningEffort } from "@freenary/domain/assistant-subscription";
import { useQueries, useQuery } from "@tanstack/react-query";

import {
  assistantStatusQueryOptions,
  SUBSCRIPTION_PROVIDER_NAMES,
  subscriptionModelsQueryOptions,
} from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";

export interface ModelOption {
  defaultEffort: ReasoningEffort | null;
  efforts: readonly ReasoningEffort[];
  id: string;
  label: string;
}

export interface ModelGroup {
  id: string;
  isFailed: boolean;
  isLoading: boolean;
  models: readonly ModelOption[];
  onRetry: () => void;
  title: string;
}

export const useModelGroups = (): ModelGroup[] => {
  const status = useQuery(assistantStatusQueryOptions());
  const subscriptions = usableSubscriptionsOf(status.data);
  const lists = useQueries({
    queries: subscriptions.map(({ provider }) =>
      subscriptionModelsQueryOptions(provider)
    ),
  });

  const serverModel = status.data?.serverModel ?? null;
  const onServer: ModelGroup[] =
    serverModel === null
      ? []
      : [
          {
            id: SERVER_MODEL,
            isFailed: false,
            isLoading: false,
            models: [
              {
                defaultEffort: null,
                efforts: [],
                id: SERVER_MODEL,
                label: serverModel,
              },
            ],
            onRetry: () => null,
            title: m.assistant_model_server_group(),
          },
        ];

  return [
    ...onServer,
    ...subscriptions.map(({ provider }, index) => {
      const list = lists[index];

      return {
        id: provider,
        isFailed: list?.isError ?? false,
        isLoading: list?.isPending ?? true,
        models: (list?.data?.models ?? []).map((model) => ({
          defaultEffort: model.defaultEffort,
          efforts: model.efforts,
          id: subscriptionChoiceId({ modelId: model.id, provider }),
          label: model.label,
        })),
        onRetry: () => {
          void list?.refetch();
        },
        title: m.assistant_model_subscription_group({
          product: SUBSCRIPTION_PROVIDER_NAMES[provider].product(),
        }),
      };
    }),
  ];
};
