import { useRef } from "react";
import { Pressable, StyleSheet } from "react-native";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { GroupedRow, Text } from "@/shared/ui";

import type { ChatSummary } from "../lib/chat-groups";

const styles = StyleSheet.create({
  delete: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  pressed: { opacity: 0.6 },
  row: {
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});

const DELETE_ACTION = "delete";

export const ChatRow = ({
  chat,
  isFirst,
  isLast,
  onDelete,
  onOpen,
}: {
  chat: ChatSummary;
  isFirst: boolean;
  isLast: boolean;
  onDelete: (onCancel: () => void) => void;
  onOpen: () => void;
}) => {
  const colors = useColors();
  const isSwiped = useRef(false);

  const handleSwipe = () => {
    isSwiped.current = true;
  };

  const handleClose = () => {
    isSwiped.current = false;
  };

  return (
    <GroupedRow isFirst={isFirst} isLast={isLast}>
      <Swipeable
        friction={1.5}
        onSwipeableClose={handleClose}
        onSwipeableOpenStartDrag={handleSwipe}
        overshootRight={false}
        renderRightActions={(_progress, _translation, { close }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => onDelete(close)}
            style={[styles.delete, { backgroundColor: colors.destructive }]}
          >
            <Text tone="onHero" weight="semibold">
              {m.mobile_ask_delete()}
            </Text>
          </Pressable>
        )}
      >
        <Pressable
          accessibilityActions={[
            { label: m.mobile_ask_delete(), name: DELETE_ACTION },
          ]}
          accessibilityRole="button"
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === DELETE_ACTION) {
              onDelete(() => null);
            }
          }}
          onPress={() => {
            if (!isSwiped.current) {
              onOpen();
            }
          }}
          style={[styles.row, { backgroundColor: colors.nativeGroup }]}
        >
          {({ pressed }) => (
            <Text style={pressed && styles.pressed}>
              {chat.title ?? m.ask_untitled_chat()}
            </Text>
          )}
        </Pressable>
      </Swipeable>
    </GroupedRow>
  );
};
