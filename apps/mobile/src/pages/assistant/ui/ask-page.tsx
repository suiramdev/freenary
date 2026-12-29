import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import type { TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { assistantStatusQueryOptions } from "@/entities/assistant-subscription";
import { useAssistantModel } from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import { BrandAvatar, Composer, OfflineBanner, Text } from "@/shared/ui";

import { useFirstName } from "../model/use-first-name";
import { AskHeader } from "./ask-header";
import { KeepOwnInsets } from "./keep-own-insets";
import { KeyboardSpacer } from "./keyboard-spacer";
import { SetUpModel } from "./set-up-model";
import { Suggestions } from "./suggestions";

const styles = StyleSheet.create({
  centered: { textAlign: "center" },
  composer: { paddingHorizontal: 16, paddingTop: 14 },
  content: { flexGrow: 1, gap: 20, paddingHorizontal: 16 },
  hero: {
    alignItems: "center",
    flex: 1,
    gap: 8,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  screen: { flex: 1 },
  title: { marginTop: 12, maxWidth: 260, textAlign: "center" },
});

const AVATAR_SIZE = 72;
const TAB_BAR_GAP = 12;

export const AskPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const params = useLocalSearchParams<{ draft?: string }>();
  const composer = useRef<ComponentRef<typeof TextInput>>(null);
  const [draft, setDraft] = useState(params.draft ?? "");
  const [seededDraft, setSeededDraft] = useState(params.draft);
  const [isComposerActive, setIsComposerActive] = useState(false);
  const status = useQuery(assistantStatusQueryOptions());
  const firstName = useFirstName();
  const model = useAssistantModel();

  if (params.draft !== seededDraft) {
    setSeededDraft(params.draft);
    setDraft(params.draft ?? "");
  }

  const handleAsk = (question: string) => {
    setDraft("");
    router.setParams({ draft: undefined });
    router.push({
      params: { id: "new", prompt: question },
      pathname: "/conversation/[id]",
    });
  };

  const handleNewChat = () => {
    setDraft("");
    composer.current?.focus();
  };

  const header = (
    <AskHeader hasHistory onNewChat={handleNewChat} title={m.nav_ask()} />
  );

  if (model.isMissing) {
    return (
      <View style={styles.screen}>
        {header}
        <KeepOwnInsets />
        <SetUpModel />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {header}
      <KeepOwnInsets />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Platform.OS === "ios" ? headerHeight : 0 },
        ]}
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      >
        <OfflineBanner loadedAt={status.dataUpdatedAt} />
        <View style={styles.hero}>
          <BrandAvatar
            isAnimated
            size={AVATAR_SIZE}
            state={isComposerActive ? "listening" : "idle"}
          />
          <Text
            accessibilityRole="header"
            size="title"
            style={styles.title}
            weight="semibold"
          >
            {firstName === null
              ? m.mobile_ask_title()
              : m.ask_new_chat_title({ name: firstName })}
          </Text>
          <Text size="paragraph" style={styles.centered} tone="muted">
            {m.ask_new_chat_description()}
          </Text>
        </View>
        <Suggestions isDisabled={model.selected === null} onAsk={handleAsk} />
      </ScrollView>
      <View style={styles.composer}>
        <Composer
          disabled={model.selected === null}
          model={{
            label: model.place,
            onPress: () => router.push("/chat-model"),
          }}
          onActiveChange={setIsComposerActive}
          onChange={setDraft}
          onSend={handleAsk}
          placeholder={m.ask_composer_placeholder()}
          ref={composer}
          value={draft}
        />
      </View>
      <KeyboardSpacer
        rest={Platform.OS === "ios" ? insets.bottom + TAB_BAR_GAP : TAB_BAR_GAP}
      />
    </View>
  );
};
