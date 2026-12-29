import { MAX_QUESTION_CHARS } from "@freenary/domain/assistant-turn";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, FONT_FAMILY, Icon, Text } from "@/shared/ui";

const SUGGESTIONS = [m.home_ask_suggestion_pace, m.home_ask_suggestion_save];

const styles = StyleSheet.create({
  bar: {
    alignItems: "center",
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth * 2,
    flexDirection: "row",
    gap: 10,
    minHeight: 54,
    paddingLeft: 12,
    paddingRight: 5,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    paddingVertical: 12,
  },
  panel: { gap: 10 },
  pressed: { opacity: 0.6 },
  send: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  strip: { marginHorizontal: -16 },
  suggestion: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth * 2,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  suggestions: { gap: 8, paddingHorizontal: 16 },
});

export const AskBar = () => {
  const colors = useColors();
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const trimmed = question.trim();
  const canSend = trimmed !== "";
  const surface = {
    backgroundColor: colors.nativeGroup,
    borderColor: colors.border,
  };

  const ask = (prompt: string) => {
    setQuestion("");
    router.push({
      params: { id: "new", prompt },
      pathname: "/conversation/[id]",
    });
  };

  const handleSend = () => {
    if (canSend) {
      ask(trimmed);
    }
  };

  return (
    <View style={styles.panel}>
      <View style={[styles.bar, surface]}>
        <BrandAvatar size={32} />
        <TextInput
          accessibilityLabel={m.home_ask_label()}
          cursorColor={colors.nativeTint}
          maxLength={MAX_QUESTION_CHARS}
          onChangeText={setQuestion}
          onSubmitEditing={handleSend}
          placeholder={m.home_ask_label()}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="send"
          selectionColor={colors.nativeTint}
          style={[styles.input, { color: colors.foreground }]}
          testID="home-ask"
          value={question}
        />
        <Pressable
          accessibilityLabel={m.assistant_send()}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={handleSend}
          style={({ pressed }) => [
            styles.send,
            {
              backgroundColor: canSend ? colors.foreground : colors.nativeFill,
            },
            pressed && styles.pressed,
          ]}
        >
          <Icon
            color={canSend ? colors.background : colors.mutedForeground}
            name="arrow-up"
            size={20}
          />
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={styles.suggestions}
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
      >
        {SUGGESTIONS.map((suggestion) => (
          <Pressable
            accessibilityRole="button"
            key={suggestion()}
            onPress={() => ask(suggestion())}
            style={({ pressed }) => [
              styles.suggestion,
              surface,
              pressed && styles.pressed,
            ]}
          >
            <Text size="callout" weight="medium">
              {suggestion()}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};
