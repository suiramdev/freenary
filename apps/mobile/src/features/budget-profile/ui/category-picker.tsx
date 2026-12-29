import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  BackHandler,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from "react-native";

import {
  categoryEntryLabel,
  CategoryIcon,
  useCategories,
  useCategoryLabel,
  useCategorySuggestions,
} from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { GroupedRow, ListMessage, SheetHeader, Text } from "@/shared/ui";

import { pickerSectionsOf } from "../lib/picker-sections";
import type { PickerSection } from "../lib/picker-sections";

const ICON_SIZE = 32;
const ICON_INSET = 60;

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 48, paddingHorizontal: 16 },
  gap: { height: 22 },
  header: { paddingBottom: 7, paddingHorizontal: 16 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

const SectionGap = ({
  leadingItem,
  trailingSection,
}: {
  leadingItem?: string;
  trailingSection?: PickerSection;
}) => (leadingItem && trailingSection ? <View style={styles.gap} /> : null);

export const CategoryPicker = ({
  onClose,
  onPick,
  used,
}: {
  onClose: () => void;
  onPick: (categoryKey: string) => void;
  used: readonly string[];
}) => {
  const colors = useColors();
  const categories = useCategories();
  const labelOf = useCategoryLabel();
  const [query, setQuery] = useState("");
  const { categories: suggested, isSearching } = useCategorySuggestions({
    direction: "outgoing",
    query,
  });

  const sections = pickerSectionsOf(
    { categories, query, suggested, used },
    {
      labelOf: categoryEntryLabel,
      suggestedTitle: m.budget_category_matches_label(),
    }
  );

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();

        return true;
      }
    );

    return () => {
      subscription.remove();
    };
  }, [onClose]);

  return (
    <>
      <SheetHeader onClose={onClose} title={m.mobile_budget_add_category()} />
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            autoCapitalize: "none",
            hideNavigationBar: false,
            hideWhenScrolling: false,
            onCancelButtonPress: () => setQuery(""),
            onChangeText: ({ nativeEvent }) => setQuery(nativeEvent.text),
            onClose: () => setQuery(""),
            placeholder: m.budget_category_search_placeholder(),
            placement: "stacked",
          },
        }}
      />
      <SectionList
        ListEmptyComponent={
          <ListMessage
            icon="search"
            title={
              isSearching
                ? m.budget_category_matches_searching()
                : m.settings_category_search_empty()
            }
          />
        }
        SectionSeparatorComponent={SectionGap}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(categoryKey) => categoryKey}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        renderItem={({ index, item: categoryKey, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            separatorInset={ICON_INSET}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => onPick(categoryKey)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <CategoryIcon category={categoryKey} size={ICON_SIZE} />
              <Text style={styles.label}>{labelOf(categoryKey)}</Text>
            </Pressable>
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) =>
          section.title === null ? null : (
            <Text
              accessibilityRole="header"
              size="footnote"
              style={styles.header}
              tone="muted"
              weight="medium"
            >
              {section.title}
            </Text>
          )
        }
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
