import { useChat } from "@ai-sdk/react";
import { publishDashboardUpdate } from "@freenary/app-model/dashboard-updates";
import { savedDashboardsOf } from "@freenary/app-model/saved-dashboards";
import { useQueryClient } from "@tanstack/react-query";
import type { UIMessage } from "ai";

import { orpc } from "@/shared/api";

import { createChatTransport } from "./chat-transport";
import { useAssistantModel } from "./use-assistant-model";

export interface AssistantChatOptions {
  conversationId: string | undefined;
  dashboardId?: string;
  initialMessages?: UIMessage[];
  onError?: () => void;
  onFinish?: (outcome: { isAbort: boolean; message: UIMessage }) => void;
}

export const useAssistantChat = ({
  conversationId,
  dashboardId,
  initialMessages,
  onError,
  onFinish,
}: AssistantChatOptions) => {
  const queryClient = useQueryClient();
  const model = useAssistantModel();
  const { effort, selected } = model;

  const chat = useChat({
    id: conversationId,
    messages: initialMessages,
    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: orpc.assistant.getStatus.key(),
      });

      onError?.();
    },
    onFinish: ({ isAbort, message }) => {
      const saved = isAbort ? [] : savedDashboardsOf(message.parts);

      if (!isAbort) {
        void queryClient.invalidateQueries({ queryKey: orpc.assistant.key() });
      }

      if (saved.length > 0) {
        publishDashboardUpdate({
          dashboardIds: saved.map((dashboard) => dashboard.dashboardId),
          refresh: () =>
            queryClient.invalidateQueries({ queryKey: orpc.dashboards.key() }),
        });
      }

      onFinish?.({ isAbort, message });
    },
    transport: createChatTransport({ dashboardId, effort, selected }),
  });

  return { chat, model };
};
