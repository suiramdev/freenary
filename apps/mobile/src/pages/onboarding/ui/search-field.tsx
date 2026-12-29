import { StyleSheet, TextInput, View } from "react-native";

import { useColors } from "@/shared/theme";
import { FONT_FAMILY, Icon } from "@/shared/ui";

const MAX_SCALE = 1.6;

const styles = StyleSheet.create({
  field: {
    alignItems: "center",
    borderRadius: 22,
    flexDirection: "row",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 44,
    paddingVertical: 0,
  },
});

export const SearchField = ({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) => {
  const colors = useColors();

  return (
    <View style={[styles.field, { backgroundColor: colors.nativeFill }]}>
      <Icon color={colors.mutedForeground} name="search" size={18} />
      <TextInput
        accessibilityLabel={label}
        accessibilityRole="search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        cursorColor={colors.nativeTint}
        maxFontSizeMultiplier={MAX_SCALE}
        onChangeText={onChange}
        placeholder={label}
        placeholderTextColor={colors.mutedForeground}
        returnKeyType="search"
        selectionColor={colors.nativeTint}
        style={[styles.input, { color: colors.foreground }]}
        value={value}
      />
    </View>
  );
};
