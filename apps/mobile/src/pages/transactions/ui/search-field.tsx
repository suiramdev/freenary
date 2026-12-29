import { useRef } from "react";
import type { ComponentRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import {
  changeTransactionFilters,
  useTransactionFilters,
} from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { FONT_FAMILY, Icon } from "@/shared/ui";

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    borderRadius: 24,
    flexDirection: "row",
    marginBottom: 16,
    marginTop: 4,
    minHeight: 48,
    paddingLeft: 16,
  },
  clear: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 10,
    paddingVertical: 0,
  },
});

const changeSearch = (search: string) => changeTransactionFilters({ search });

export const SearchField = () => {
  const colors = useColors();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const { search } = useTransactionFilters();

  return (
    <View style={[styles.box, { backgroundColor: colors.nativeFill }]}>
      <Icon color={colors.mutedForeground} name="search" size={20} />
      <TextInput
        accessibilityLabel={m.mobile_transactions_search()}
        autoCapitalize="none"
        cursorColor={colors.nativeTint}
        onChangeText={changeSearch}
        placeholder={m.mobile_transactions_search()}
        placeholderTextColor={colors.mutedForeground}
        ref={input}
        returnKeyType="search"
        selectionColor={colors.nativeTint}
        style={[styles.input, { color: colors.foreground }]}
        value={search}
      />
      {search === "" ? null : (
        <Pressable
          accessibilityLabel={m.mobile_transactions_search_clear()}
          accessibilityRole="button"
          onPress={() => {
            changeSearch("");
            input.current?.focus();
          }}
          style={styles.clear}
        >
          <Icon color={colors.mutedForeground} name="x" size={18} />
        </Pressable>
      )}
    </View>
  );
};
