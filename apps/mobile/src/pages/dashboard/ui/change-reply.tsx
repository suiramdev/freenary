import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, Icon, LinkAction, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  close: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    marginRight: -8,
    marginTop: -8,
    width: 44,
  },
  content: { flex: 1, gap: 4 },
  panel: {
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: "#000000",
    shadowOffset: { height: 12, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  reply: { flexGrow: 0, maxHeight: 132 },
});

export const ChangeReply = ({
  isError = false,
  onDismiss,
  onOpenChat,
  text,
}: {
  isError?: boolean;
  onDismiss?: () => void;
  onOpenChat?: () => void;
  text: string;
}) => {
  const colors = useColors();

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole={isError ? "alert" : undefined}
      style={[
        styles.panel,
        {
          backgroundColor: colors.nativeAlert,
          borderColor: colors.nativeGlassEdge,
        },
      ]}
    >
      {isError ? (
        <Icon color={colors.destructive} name="circle-alert" size={22} />
      ) : (
        <BrandAvatar size={26} state="happy" />
      )}
      <View style={styles.content}>
        <ScrollView style={styles.reply}>
          <Text>{text}</Text>
        </ScrollView>
        {onOpenChat ? (
          <LinkAction
            label={m.dashboard_change_open_chat()}
            onPress={onOpenChat}
          />
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable
          accessibilityLabel={m.dashboard_change_dismiss()}
          accessibilityRole="button"
          onPress={onDismiss}
          style={styles.close}
        >
          <Icon color={colors.mutedForeground} name="x" size={20} />
        </Pressable>
      ) : null}
    </View>
  );
};
