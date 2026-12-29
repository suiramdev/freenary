import { ORPCError } from "@orpc/client";
import { useQuery } from "@tanstack/react-query";
import type { UIMessage } from "ai";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { ListMessage, OfflineBanner, Skeleton } from "@/shared/ui";

import { conversationQueryOptions } from "../api/conversation-queries";
import { AskHeader } from "./ask-header";
import { ConversationChat } from "./conversation-chat";
import { Thinking } from "./conversation-screen";
import { NewConversation } from "./new-conversation";
import { Question } from "./question";

const NEW_CONVERSATION = "new";

const styles = StyleSheet.create({
  banner: { paddingHorizontal: 16 },
  bubble: { alignSelf: "flex-end" },
  loading: { gap: 20, padding: 16 },
  screen: { flex: 1 },
});

const LoadingChat = ({ prompt }: { prompt: string | undefined }) => (
  <ScrollView
    accessibilityLabel={m.assistant_loading_transcript()}
    accessibilityState={{ busy: true }}
    contentContainerStyle={styles.loading}
    contentInsetAdjustmentBehavior="automatic"
  >
    {prompt === undefined ? (
      <>
        <Skeleton height={44} radius={22} style={styles.bubble} width="70%" />
        <Skeleton height={32} width={32} />
        <Skeleton height={20} />
        <Skeleton height={20} width="80%" />
        <Skeleton height={200} radius={22} />
      </>
    ) : (
      <>
        <Question text={prompt} />
        <Thinking isRetry={false} />
      </>
    )}
  </ScrollView>
);

const SavedConversation = ({
  conversationId,
  onNewChat,
  onPromptSent,
  prompt,
}: {
  conversationId: string;
  onNewChat: () => void;
  onPromptSent: () => void;
  prompt: string | undefined;
}) => {
  const conversation = useQuery({
    ...conversationQueryOptions(conversationId),
    refetchOnMount: "always",
  });

  const { error, isFetchedAfterMount, isFetching, refetch } = conversation;
  const saved = conversation.data;

  if (saved && isFetchedAfterMount) {
    // SAFETY: the parts are the JSON the assistant's own stream wrote, which the API cannot type more precisely than a JSON column.
    const initialMessages = saved.messages as UIMessage[];

    return (
      <>
        <View style={styles.banner}>
          <OfflineBanner loadedAt={conversation.dataUpdatedAt} />
        </View>
        <ConversationChat
          conversationId={conversationId}
          initialMessages={initialMessages}
          onPromptSent={onPromptSent}
          prompt={prompt}
        />
      </>
    );
  }

  if (!error) {
    return <LoadingChat prompt={prompt} />;
  }

  return error instanceof ORPCError && error.code === "NOT_FOUND" ? (
    <ListMessage
      action={{ label: m.ask_new_chat(), onPress: onNewChat }}
      icon="messages"
      text={m.ask_chat_missing_description()}
      title={m.ask_chat_missing_title()}
    />
  ) : (
    <ListMessage
      action={{
        label: m.assistant_retry(),
        loading: isFetching,
        onPress: () => {
          void refetch();
        },
      }}
      icon="circle-alert"
      title={m.mobile_ask_chat_error()}
    />
  );
};

const ConversationTitle = ({
  conversationId,
  onNewChat,
}: {
  conversationId: string;
  onNewChat: () => void;
}) => {
  const conversation = useQuery({
    ...conversationQueryOptions(conversationId),
    enabled: false,
  });

  return (
    <AskHeader
      onNewChat={onNewChat}
      title={conversation.data?.title ?? m.ask_untitled_chat()}
    />
  );
};

export const ConversationPage = () => {
  const router = useRouter();
  const { id, prompt } = useLocalSearchParams<{
    id: string;
    prompt?: string;
  }>();

  const handleNewChat = () => router.dismissTo("/ask");

  return (
    <View style={styles.screen}>
      <ConversationTitle conversationId={id} onNewChat={handleNewChat} />
      {id === NEW_CONVERSATION ? (
        <NewConversation
          onCreated={(conversationId, question) =>
            router.setParams({ id: conversationId, prompt: question })
          }
          prompt={prompt}
        />
      ) : (
        <SavedConversation
          conversationId={id}
          key={id}
          onNewChat={handleNewChat}
          onPromptSent={() => router.setParams({ prompt: undefined })}
          prompt={prompt}
        />
      )}
    </View>
  );
};
