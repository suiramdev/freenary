import { useRouter } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { AssistantModelState } from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import { BrandAvatar, Composer } from "@/shared/ui";

import { ANSWER_AVATAR_SIZE } from "./answer";
import { thinkingLabel } from "./answer-progress";
import { KeyboardSpacer } from "./keyboard-spacer";
import { ProgressRow } from "./progress-row";

const MIN_BOTTOM_GAP = 12;

const styles = StyleSheet.create({
  composer: { paddingHorizontal: 16, paddingTop: 6 },
  screen: { flex: 1 },
  thinking: { gap: 8 },
});

export const Thinking = ({ isRetry }: { isRetry: boolean }) => (
  <View style={styles.thinking}>
    <BrandAvatar isAnimated size={ANSWER_AVATAR_SIZE} state="thinking" />
    <ProgressRow label={thinkingLabel(isRetry)} status="running" />
  </View>
);

export const ConversationScreen = ({
  children,
  model,
  ...composer
}: {
  children: ReactNode;
  model: AssistantModelState;
} & Omit<ComponentProps<typeof Composer>, "model" | "placeholder">) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      {children}
      <View style={styles.composer}>
        <Composer
          {...composer}
          model={{
            label: model.place,
            onPress: () => router.push("/chat-model"),
          }}
          placeholder={m.mobile_ask_follow_up()}
        />
      </View>
      <KeyboardSpacer rest={Math.max(insets.bottom, MIN_BOTTOM_GAP)} />
    </View>
  );
};
