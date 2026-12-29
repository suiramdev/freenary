import { Stack, useRouter } from "expo-router";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

const styles = StyleSheet.create({
  afterTitle: { paddingLeft: 8 },
  button: {
    alignItems: "center",
    borderRadius: 22,
    elevation: 3,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
});

const SYMBOLS = {
  history: "clock.arrow.circlepath",
  "square-pen": "square.and.pencil",
} as const satisfies Partial<Record<IconName, string>>;

interface AskHeaderButton {
  icon: keyof typeof SYMBOLS;
  label: string;
  onPress: () => void;
}

const HeaderButton = ({ icon, label, onPress }: AskHeaderButton) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, { backgroundColor: colors.nativeGroup }]}
    >
      <Icon color={colors.foreground} name={icon} />
    </Pressable>
  );
};

export const AskHeader = ({
  hasHistory = false,
  onNewChat,
  title,
}: {
  hasHistory?: boolean;
  onNewChat: () => void;
  title: string;
}) => {
  const router = useRouter();
  const colors = useColors();
  const history: AskHeaderButton = {
    icon: "history",
    label: m.ask_history_open(),
    onPress: () => router.push("/chats"),
  };

  const newChat: AskHeaderButton = {
    icon: "square-pen",
    label: m.ask_new_chat(),
    onPress: onNewChat,
  };

  const nativeButton = ({ icon, label, onPress }: AskHeaderButton) => ({
    accessibilityLabel: label,
    icon: { name: SYMBOLS[icon], type: "sfSymbol" as const },
    label,
    onPress,
    tintColor: colors.foreground,
    type: "button" as const,
  });

  const renderHistory = () => <HeaderButton {...history} />;
  const renderNewChat = () => (
    <View style={styles.afterTitle}>
      <HeaderButton {...newChat} />
    </View>
  );

  const left =
    Platform.OS === "ios"
      ? { unstable_headerLeftItems: () => [nativeButton(history)] }
      : { headerLeft: renderHistory };

  const right =
    Platform.OS === "ios"
      ? { unstable_headerRightItems: () => [nativeButton(newChat)] }
      : { headerRight: renderNewChat };

  return (
    <Stack.Screen
      options={{
        headerLargeTitle: false,
        headerTitleAlign: "center",
        title,
        ...(hasHistory && left),
        ...right,
      }}
    />
  );
};
