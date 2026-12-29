import { useMutation } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import {
  assistantErrorMessage,
  useAssistantModel,
} from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { Banner } from "@/shared/ui";

import { ConversationScreen, Thinking } from "./conversation-screen";
import { Question } from "./question";
import { SetUpModel } from "./set-up-model";
import { Transcript } from "./transcript";

export const NewConversation = ({
  onCreated,
  prompt,
}: {
  onCreated: (conversationId: string, question: string) => void;
  prompt: string | undefined;
}) => {
  const model = useAssistantModel();
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState(prompt);
  const isStarted = useRef(false);
  const { error, isError, mutate } = useMutation({
    ...orpc.assistant.createConversation.mutationOptions(),
    meta: { errorShownInline: true },
  });

  const start = (text: string) => {
    setDraft("");
    setQuestion(text);
    mutate(undefined, {
      onSuccess: ({ conversationId }) => onCreated(conversationId, text),
    });
  };

  const startPrompt = useEffectEvent((text: string) => {
    if (!isStarted.current) {
      isStarted.current = true;
      start(text);
    }
  });

  useEffect(() => {
    if (prompt !== undefined && model.isReady) {
      startPrompt(prompt);
    }
  }, [model.isReady, prompt]);

  if (model.isMissing) {
    return <SetUpModel />;
  }

  return (
    <ConversationScreen
      disabled={!model.isReady}
      isStreaming={question !== undefined && !isError}
      model={model}
      onChange={setDraft}
      onSend={start}
      value={draft}
    >
      <Transcript turns={0}>
        {question === undefined ? null : <Question text={question} />}
        {question === undefined || isError ? null : (
          <Thinking isRetry={false} />
        )}
        {error && question !== undefined ? (
          <Banner
            action={{
              label: m.assistant_retry(),
              onPress: () => start(question),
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
