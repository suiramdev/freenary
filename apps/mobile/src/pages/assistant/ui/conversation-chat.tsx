import type { UIMessage } from "ai";
import { memo } from "react";
import type { ComponentProps } from "react";

import { assistantErrorMessage } from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import { Banner, BrandAvatar } from "@/shared/ui";

import { useConversationChat } from "../model/use-conversation-chat";
import type { ConversationChatOptions } from "../model/use-conversation-chat";
import { Answer, ANSWER_AVATAR_SIZE } from "./answer";
import { ConversationScreen, Thinking } from "./conversation-screen";
import { Question, questionText } from "./question";
import { SetUpModel } from "./set-up-model";
import { Transcript } from "./transcript";

const MessageRow = ({
  message,
  ...answer
}: ComponentProps<typeof Answer> & { message: UIMessage }) =>
  message.role === "assistant" ? (
    <Answer {...answer} message={message} />
  ) : (
    <Question text={questionText(message)} />
  );

const Message = memo(MessageRow);

export const ConversationChat = (options: ConversationChatOptions) => {
  const {
    ask,
    avatarState,
    awaitingFirstChunk,
    draft,
    error,
    isSettled,
    isStreaming,
    liveMessageId,
    messages,
    model,
    retry,
    send,
    setDraft,
    setIsComposerActive,
    status,
    stop,
    streamingMessageId,
    turn,
  } = useConversationChat(options);

  const makeDashboard = () => ask(m.ask_make_dashboard_prompt());

  if (model.isMissing && messages.length === 0) {
    return <SetUpModel />;
  }

  const isUnanswered = messages.at(-1)?.role === "user";

  return (
    <ConversationScreen
      disabled={!model.isReady}
      isStreaming={isStreaming}
      model={model}
      onActiveChange={setIsComposerActive}
      onChange={setDraft}
      onSend={send}
      onStop={() => {
        void stop();
      }}
      value={draft}
    >
      <Transcript turns={turn?.startedAt ?? 0}>
        {messages.map((message, index) => {
          const isLive = message.id === streamingMessageId;
          const isLast = index === messages.length - 1;

          return (
            <Message
              avatarState={
                message.id === liveMessageId ? avatarState : undefined
              }
              isLive={isLive}
              isRetry={isLive && (turn?.isRetry ?? false)}
              key={message.id}
              message={message}
              onMakeDashboard={isSettled ? makeDashboard : undefined}
              onRetry={isLast && isSettled ? retry : undefined}
              startedAt={isLive ? turn?.startedAt : undefined}
              status={isLive ? status : "ready"}
            />
          );
        })}
        {awaitingFirstChunk ? (
          <Thinking isRetry={turn?.isRetry ?? false} />
        ) : null}
        {error && isUnanswered ? (
          <BrandAvatar isAnimated size={ANSWER_AVATAR_SIZE} state="error" />
        ) : null}
        {error ? (
          <Banner
            action={{
              label: m.assistant_retry(),
              onPress: () => retry(null),
            }}
            text={assistantErrorMessage(error.message)}
            title={m.mobile_ask_failed_title()}
            tone="error"
          />
        ) : null}
      </Transcript>
    </ConversationScreen>
  );
};
