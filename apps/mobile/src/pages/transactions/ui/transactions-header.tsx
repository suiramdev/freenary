import { Stack, useIsFocused, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import type { SearchBarCommands } from "react-native-screens";

import {
  changeTransactionFilters,
  currentTransactionFilters,
  hasActiveFilters,
  useTransactionFilters,
} from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
});

const SHEET_CLOSE_MS = 500;

const useFiltersButton = () => {
  const router = useRouter();
  const isActive = hasActiveFilters(useTransactionFilters());

  return {
    isActive,
    label: isActive
      ? m.mobile_transactions_filters_active()
      : m.mobile_transactions_filters_open(),
    onPress: () => router.push("/transaction-filters"),
  };
};

const useSettledOnFocus = (isActive: boolean): boolean => {
  const isFocused = useIsFocused();
  const [settled, setSettled] = useState(isActive);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    const timer = setTimeout(() => setSettled(isActive), SHEET_CLOSE_MS);

    return () => clearTimeout(timer);
  }, [isActive, isFocused]);

  return settled;
};

const FiltersButton = () => {
  const colors = useColors();
  const { isActive, label, onPress } = useFiltersButton();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.button}
    >
      <Icon
        color={isActive ? colors.nativeTint : colors.foreground}
        name="filter"
      />
    </Pressable>
  );
};

const renderFiltersButton = () => <FiltersButton />;

export const TransactionsHeader = () => {
  const colors = useColors();
  const searchBar = useRef<SearchBarCommands>(null);
  const typed = useRef("");
  const { search } = useTransactionFilters();
  const { isActive, label, onPress } = useFiltersButton();
  const isShownActive = useSettledOnFocus(isActive);

  useEffect(() => {
    if (search !== typed.current) {
      typed.current = search;
      searchBar.current?.setText(search);
    }
  }, [search]);

  const changeSearch = (text: string) => {
    typed.current = text;

    if (text !== currentTransactionFilters().search) {
      changeTransactionFilters({ search: text });
    }
  };

  return (
    <Stack.Screen
      options={{
        headerLargeTitle: true,
        headerTransparent: Platform.OS === "ios",
        title: m.nav_budget_transactions(),
        ...(Platform.OS === "ios"
          ? {
              headerSearchBarOptions: {
                autoCapitalize: "none",
                hideNavigationBar: false,
                hideWhenScrolling: false,
                onCancelButtonPress: () => changeSearch(""),
                onChangeText: ({ nativeEvent }) =>
                  changeSearch(nativeEvent.text),
                onClose: () => changeSearch(""),
                placeholder: m.mobile_transactions_search(),
                placement: "stacked",
                ref: searchBar,
              },
              unstable_headerRightItems: () => [
                {
                  accessibilityLabel: label,
                  icon: {
                    name: "line.3.horizontal.decrease" as const,
                    type: "sfSymbol" as const,
                  },
                  label,
                  onPress,
                  tintColor: isShownActive
                    ? colors.nativeTint
                    : colors.foreground,
                  type: "button" as const,
                  variant: isShownActive
                    ? ("prominent" as const)
                    : ("plain" as const),
                },
              ],
            }
          : {
              headerRight: renderFiltersButton,
            }),
      }}
    />
  );
};
