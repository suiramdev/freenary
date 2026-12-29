import { assistantAvatarState } from "@freenary/app-model/assistant-avatar-state";
import { isToolPart } from "@freenary/app-model/assistant-execution";
import { livenessOf } from "@freenary/app-model/assistant-liveness";
import { isFailedAnswer } from "@freenary/domain/assistant-turn";
import type { UIMessage } from "ai";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Temporal } from "temporal-polyfill";

import { useAssistantChat } from "@/features/assistant-chat";

const ACKNOWLEDGE_MS = 1600;

const STORED_FAILURE = new Error("answer_failed");

export interface AssistantTurn {
  isRetry: boolean;
  startedAt: number;
}

export interface ConversationChatOptions {
  conversationId: string;
  initialMessages: UIMessage[];
  onPromptSent: () => void;
  prompt: string | undefined;
}

const isToolRunning = (message: UIMessage | undefined): boolean =>
  message?.parts.some(
    (part) =>
      isToolPart(part) &&
      (part.state === "input-streaming" || part.state === "input-available")
  ) ?? false;

export const useConversationChat = ({
  conversationId,
  initialMessages,
  onPromptSent,
  prompt,
}: ConversationChatOptions) => {
  const [draft, setDraft] = useState("");
  const [isComposerActive, setIsComposerActive] = useState(false);
  const [hasJustFinished, setHasJustFinished] = useState(false);
  const [turn, setTurn] = useState<AssistantTurn>();
  const lastQuestion = useRef("");
  const isPromptSent = useRef(false);

  const { chat, model } = useAssistantChat({
    conversationId,
    initialMessages,
    onError: () => setDraft((current) => current || lastQuestion.current),
    onFinish: ({ isAbort }) => {
      if (!isAbort) {
        setDraft((current) =>
          current === lastQuestion.current ? "" : current
        );

        setHasJustFinished(true);
      }
    },
  });

  const { error, messages, regenerate, sendMessage, status, stop } = chat;

  useEffect(() => {
    if (!hasJustFinished) {
      return;
    }

    const timer = setTimeout(() => setHasJustFinished(false), ACKNOWLEDGE_MS);

    return () => clearTimeout(timer);
  }, [hasJustFinished]);

  const startTurn = (isRetry: boolean) =>
    setTurn({ isRetry, startedAt: Temporal.Now.instant().epochMilliseconds });

  const ask = (text: string) => {
    lastQuestion.current = text;
    startTurn(false);
    void sendMessage({ text });
  };

  const send = (text: string) => {
    setDraft("");
    setIsComposerActive(false);
    ask(text);
  };

  const retry = (messageId: string | null) => {
    startTurn(true);
    void regenerate(messageId === null ? undefined : { messageId });
  };

  const sendPrompt = useEffectEvent((question: string) => {
    if (isPromptSent.current) {
      return;
    }

    isPromptSent.current = true;
    onPromptSent();

    if (messages.length === 0) {
      ask(question);
    }
  });

  useEffect(() => {
    if (prompt !== undefined && model.isReady) {
      // oxlint-disable-next-line react/set-state-in-effect -- the prompt arrives with the route, and is sent once the model has loaded
      sendPrompt(prompt);
    }
  }, [model.isReady, prompt]);

  const lastMessage = messages.at(-1);
  const hasStoredFailure =
    error === undefined &&
    status === "ready" &&
    lastMessage !== undefined &&
    isFailedAnswer(lastMessage);

  const liveness = livenessOf({
    attention: hasJustFinished || isComposerActive || error !== undefined,
    messages,
    status,
  });

  return {
    ...liveness,
    ask,
    avatarState: assistantAvatarState({
      composerActive: isComposerActive,
      hasError: error !== undefined,
      justFinished: hasJustFinished,
      status,
      toolRunning: isToolRunning(lastMessage),
    }),
    draft,
    error: error ?? (hasStoredFailure ? STORED_FAILURE : undefined),
    isSettled: status === "ready" && model.isReady && !hasStoredFailure,
    isStreaming: status === "streaming" || status === "submitted",
    messages,
    model,
    retry,
    send,
    setDraft,
    setIsComposerActive,
    status,
    stop,
    turn,
  };
};
