import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { SectionList, StyleSheet, View } from "react-native";
import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import {
  Banner,
  ListMessage,
  Segmented,
  SheetHeader,
  Skeleton,
  Text,
} from "@/shared/ui";

import { conversationsQueryOptions } from "../api/conversation-queries";
import { chatGroupsOf } from "../lib/chat-groups";
import { useDeleteChat } from "../model/use-delete-chat";
import { ChatRow } from "./chat-row";

const styles = StyleSheet.create({
  content: { paddingBottom: 32, paddingHorizontal: 16, paddingTop: 8 },
  group: { paddingBottom: 7, paddingHorizontal: 16, paddingTop: 20 },
  hint: { paddingHorizontal: 16, paddingTop: 8 },
  notice: { paddingTop: 20 },
});

const LOADING_HEIGHT = 160;

export const ChatsPage = () => {
  const router = useRouter();
  const deleteChat = useDeleteChat();
  const chats = useQuery({
    ...conversationsQueryOptions(),
    meta: { errorShownInline: true },
  });

  const groups = chats.data
    ? chatGroupsOf(chats.data.conversations, Temporal.Now.plainDateISO())
    : [];

  let notice: ReactNode = (
    <View
      accessibilityLabel={m.ask_chats_loading()}
      accessibilityState={{ busy: true }}
      accessible
    >
      <Skeleton height={LOADING_HEIGHT} radius={22} />
    </View>
  );

  if (chats.data) {
    notice = <ListMessage icon="messages" title={m.ask_chats_empty()} />;
  } else if (chats.isError) {
    notice = (
      <Banner
        action={{
          label: m.assistant_retry(),
          loading: chats.isFetching,
          onPress: () => {
            void chats.refetch();
          },
        }}
        title={m.mobile_ask_chats_error()}
        tone="error"
      />
    );
  }

  return (
    <>
      <SheetHeader title={m.ask_history_label()} />
      <SectionList
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={({ id }) => id}
        ListEmptyComponent={<View style={styles.notice}>{notice}</View>}
        ListFooterComponent={
          groups.length > 0 ? (
            <Text size="footnote" style={styles.hint} tone="muted">
              {m.mobile_ask_delete_hint()}
            </Text>
          ) : undefined
        }
        ListHeaderComponent={
          <Segmented
            label={m.ask_history_label()}
            onChange={(tab) => {
              if (tab === "dashboards") {
                router.replace("/dashboards");
              }
            }}
            segments={[
              { label: m.ask_tab_chats(), value: "chats" },
              { label: m.ask_tab_dashboards(), value: "dashboards" },
            ]}
            value="chats"
          />
        }
        renderItem={({ index, item: chat, section }) => (
          <ChatRow
            chat={chat}
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            onDelete={(onCancel) => deleteChat(chat.id, onCancel)}
            onOpen={() => {
              router.back();
              router.push({
                params: { id: chat.id },
                pathname: "/conversation/[id]",
              });
            }}
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text
            accessibilityRole="header"
            size="footnote"
            style={styles.group}
            tone="muted"
          >
            {section.period === "today"
              ? m.mobile_ask_today()
              : m.mobile_ask_earlier()}
          </Text>
        )}
        sections={groups}
        stickySectionHeadersEnabled={false}
      />
    </>
  );
};
