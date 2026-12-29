import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { assistantErrorMessage } from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, FONT_FAMILY, Icon, Spinner } from "@/shared/ui";

import { useDashboardChange } from "../model/use-dashboard-change";
import { ChangeReply } from "./change-reply";

const MAX_INPUT_SCALE = 1.4;

const styles = StyleSheet.create({
  bar: {
    alignItems: "center",
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 10,
    minHeight: 56,
    paddingLeft: 12,
    paddingRight: 6,
    shadowColor: "#000000",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    maxHeight: 120,
    paddingVertical: 12,
  },
  panel: { gap: 10 },
  send: {
    alignItems: "center",
    alignSelf: "flex-end",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    marginBottom: 5,
    width: 44,
  },
});

export const ChangeDashboardBar = ({
  conversationId,
  dashboardId,
}: {
  conversationId: string | null;
  dashboardId: string;
}) => {
  const colors = useColors();
  const router = useRouter();
  const [instruction, setInstruction] = useState("");
  const [dismissedReply, setDismissedReply] = useState("");
  const [wasWorking, setWasWorking] = useState(false);
  const { chatId, error, isUnavailable, isWorking, reply, requestChange } =
    useDashboardChange({ conversationId, dashboardId });

  const trimmed = instruction.trim();
  const canSend = trimmed !== "" && !isWorking && !isUnavailable;
  const isReplyShown = !isWorking && reply !== "" && reply !== dismissedReply;
  const placeholder = isUnavailable
    ? m.mobile_dashboard_change_unavailable()
    : m.dashboard_change_placeholder();

  const handleSend = () => {
    if (canSend) {
      requestChange(trimmed);
    }
  };

  if (wasWorking !== isWorking) {
    setWasWorking(isWorking);

    if (!isWorking && !error) {
      setInstruction("");
    }
  }

  const isActive = canSend || isWorking;

  return (
    <View style={styles.panel}>
      {isReplyShown ? (
        <ChangeReply
          onDismiss={() => setDismissedReply(reply)}
          onOpenChat={
            chatId === null
              ? undefined
              : () =>
                  router.push({
                    params: { id: chatId },
                    pathname: "/conversation/[id]",
                  })
          }
          text={reply}
        />
      ) : null}
      {error && !isWorking ? (
        <ChangeReply isError text={assistantErrorMessage(error.message)} />
      ) : null}
      <View
        style={[
          styles.bar,
          {
            backgroundColor: colors.nativeAlert,
            borderColor: colors.nativeGlassEdge,
          },
        ]}
      >
        <BrandAvatar
          isAnimated={isWorking}
          size={30}
          state={isWorking ? "thinking" : "idle"}
        />
        <TextInput
          accessibilityLabel={m.dashboard_change_label()}
          cursorColor={colors.nativeTint}
          editable={!isUnavailable && !isWorking}
          multiline
          onChangeText={setInstruction}
          onSubmitEditing={handleSend}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          maxFontSizeMultiplier={MAX_INPUT_SCALE}
          returnKeyType="send"
          selectionColor={colors.nativeTint}
          style={[styles.input, { color: colors.foreground }]}
          submitBehavior="blurAndSubmit"
          testID="change-dashboard"
          value={instruction}
        />
        <Pressable
          accessibilityLabel={
            isWorking
              ? m.dashboard_change_working()
              : m.dashboard_change_submit()
          }
          accessibilityRole="button"
          accessibilityState={{ busy: isWorking, disabled: !canSend }}
          disabled={!canSend}
          onPress={handleSend}
          style={[
            styles.send,
            {
              backgroundColor: isActive ? colors.foreground : colors.nativeFill,
            },
          ]}
        >
          {isWorking ? (
            <Spinner color={colors.background} />
          ) : (
            <Icon
              color={isActive ? colors.background : colors.mutedForeground}
              name="arrow-up"
              size={20}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
};
