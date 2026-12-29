import { Pressable, StyleSheet, View } from "react-native";

import type { BankOption } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, Spinner, Text } from "@/shared/ui";

const ICON_SIZE = 21;

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: { flex: 1, gap: 1 },
});

const contentOf = (option: BankOption) => {
  if (option.kind === "available") {
    return { name: option.bank.name, note: null };
  }

  const { institutionName, status } = option.connection;

  return {
    name: institutionName,
    note: status === "ACTIVE" ? m.bank_row_connected() : m.bank_row_paused(),
  };
};

export const BankOptionRow = ({
  isDisabled,
  isOpening,
  onPress,
  option,
}: {
  isDisabled: boolean;
  isOpening: boolean;
  onPress: () => void;
  option: BankOption;
}) => {
  const colors = useColors();
  const { name, note } = contentOf(option);

  return (
    <Pressable
      accessibilityLabel={note === null ? name : `${name}, ${note}`}
      accessibilityRole="button"
      accessibilityState={{ busy: isOpening, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon color={colors.mutedForeground} name="landmark" size={ICON_SIZE} />
      <View style={styles.text}>
        <Text>{name}</Text>
        {note === null ? null : (
          <Text size="footnote" tone="muted">
            {note}
          </Text>
        )}
      </View>
      {isOpening ? (
        <Spinner color={colors.mutedForeground} />
      ) : (
        <Icon color={colors.mutedForeground} name="chevron-right" size={17} />
      )}
    </Pressable>
  );
};
