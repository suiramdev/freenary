import { Stack } from "expo-router";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { FONT_FAMILY, Icon } from "@/shared/ui";

const MAX_SCALE = 1.6;
const SHEET_TOP = 16;

const styles = StyleSheet.create({
  close: {
    alignItems: "center",
    borderRadius: 22,
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.12)",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  field: {
    alignItems: "center",
    borderRadius: 22,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingBottom: 6,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 44,
    paddingVertical: 0,
  },
  pressed: { opacity: 0.6 },
});

export const SearchHeader = ({
  onAsk,
  onClose,
  onType,
  text,
}: {
  onAsk: () => void;
  onClose: () => void;
  onType: (text: string) => void;
  text: string;
}) => {
  const colors = useColors();
  const { top } = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen
        options={{ headerShown: false, title: m.command_menu_title() }}
      />
      <View
        style={[
          styles.header,
          { paddingTop: Platform.OS === "ios" ? SHEET_TOP : top + SHEET_TOP },
        ]}
      >
        <View style={[styles.field, { backgroundColor: colors.nativeFill }]}>
          <Icon color={colors.mutedForeground} name="search" size={18} />
          <TextInput
            accessibilityLabel={m.command_menu_title()}
            accessibilityRole="search"
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            clearButtonMode="while-editing"
            cursorColor={colors.nativeTint}
            maxFontSizeMultiplier={MAX_SCALE}
            onChangeText={onType}
            onSubmitEditing={onAsk}
            placeholder={m.command_menu_placeholder()}
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="search"
            selectionColor={colors.nativeTint}
            style={[styles.input, { color: colors.foreground }]}
            value={text}
          />
        </View>
        <Pressable
          accessibilityLabel={m.mobile_sheet_close()}
          accessibilityRole="button"
          onPress={onClose}
          style={({ pressed }) => [
            styles.close,
            { backgroundColor: colors.nativeGroup },
            pressed && styles.pressed,
          ]}
        >
          <Icon color={colors.foreground} name="x" size={20} />
        </Pressable>
      </View>
    </>
  );
};
