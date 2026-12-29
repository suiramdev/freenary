import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { useAssistantChat } from "@/features/assistant-chat";
import { orpc } from "@/shared/api";

import { replyText } from "./reply-text";

export const useDashboardChange = ({
  conversationId,
  dashboardId,
}: {
  conversationId: string | null;
  dashboardId: string;
}) => {
  const [chatId, setChatId] = useState(conversationId);
  const [pending, setPending] = useState<string | null>(null);
  const sent = useRef<string | null>(null);

  const createConversation = useMutation({
    ...orpc.assistant.createConversation.mutationOptions(),
    meta: { errorShownInline: true },
  });

  const { chat, model } = useAssistantChat({
    conversationId: chatId ?? undefined,
    dashboardId,
  });

  const { sendMessage } = chat;

  useEffect(() => {
    if (
      pending === null ||
      chatId === null ||
      !model.isReady ||
      sent.current === pending
    ) {
      return;
    }

    sent.current = pending;
    setPending(null);
    void sendMessage({ text: pending });
  }, [chatId, model.isReady, pending, sendMessage]);

  const requestChange = (instruction: string) => {
    sent.current = null;
    setPending(instruction);

    if (chatId === null) {
      createConversation.mutate(undefined, {
        onError: () => setPending(null),
        onSuccess: ({ conversationId: created }) => setChatId(created),
      });
    }
  };

  return {
    chatId,
    error: chat.error ?? createConversation.error,
    isUnavailable: model.isMissing,
    isWorking:
      pending !== null ||
      chat.status === "submitted" ||
      chat.status === "streaming",
    reply: chat.status === "ready" ? replyText(chat.messages.at(-1)) : "",
    requestChange,
  };
};
