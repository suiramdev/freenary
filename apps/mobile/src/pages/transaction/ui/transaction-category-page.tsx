import type {
  SpendingCategory,
  TransactionDirection,
} from "@freenary/domain/taxonomy";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, SectionList, StyleSheet, View } from "react-native";

import {
  CategoryIcon,
  categoryLabel,
  useCategorySuggestions,
} from "@/entities/category";
import {
  transactionQueryOptions,
  transactionTitle,
} from "@/entities/transaction";
import type { Transaction } from "@/entities/transaction";
import {
  askCategoryScope,
  useCategoryChange,
} from "@/features/transaction-edit";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import {
  Button,
  GroupedRow,
  Icon,
  ListMessage,
  SheetHeader,
  Text,
} from "@/shared/ui";

import { categorySectionsOf } from "../model/category-rows";
import type { CategorySection } from "../model/category-rows";
import { TransactionProblem, TransactionSkeleton } from "./transaction-states";

const ICON_SIZE = 32;
const ICON_INSET = 60;

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 48, paddingHorizontal: 16 },
  gap: { height: 22 },
  header: { paddingBottom: 7, paddingHorizontal: 16 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
  reset: { marginBottom: 22 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

const CategoryRow = ({
  category,
  isSelected,
  onPress,
}: {
  category: SpendingCategory;
  isSelected: boolean;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CategoryIcon category={category} size={ICON_SIZE} />
      <Text style={styles.label}>{categoryLabel(category)}</Text>
      {isSelected ? (
        <Icon color={colors.nativeTint} name="check" size={20} />
      ) : null}
    </Pressable>
  );
};

const SectionGap = ({
  leadingItem,
  trailingSection,
}: {
  leadingItem?: SpendingCategory;
  trailingSection?: CategorySection;
}) => (leadingItem && trailingSection ? <View style={styles.gap} /> : null);

const CategoryPicker = ({
  query,
  transaction,
}: {
  query: string;
  transaction: Transaction;
}) => {
  const router = useRouter();
  const colors = useColors();
  const change = useCategoryChange();
  const direction: TransactionDirection =
    transaction.amount > 0 ? "incoming" : "outgoing";

  const { categories: suggested, isSearching } = useCategorySuggestions({
    currency: transaction.currency,
    direction,
    query,
  });

  const sections = categorySectionsOf(
    { direction, query, suggested },
    {
      labelOf: categoryLabel,
      suggestedTitle: m.budget_category_matches_label(),
    }
  );

  const choose = (category: SpendingCategory | null) => {
    const apply = (applyToMerchant: boolean) => {
      change.mutate({ applyToMerchant, category, transaction });
      router.back();
    };

    if (transaction.hasMerchant === true) {
      askCategoryScope(transactionTitle(transaction), apply);
    } else {
      apply(true);
    }
  };

  return (
    <SectionList
      ListEmptyComponent={
        <ListMessage
          icon="search"
          title={
            isSearching
              ? m.budget_category_matches_searching()
              : m.budget_category_search_empty()
          }
        />
      }
      ListHeaderComponent={
        transaction.category === transaction.derivedCategory ||
        query !== "" ? undefined : (
          <Button
            icon="undo"
            label={m.budget_category_reset()}
            onPress={() => choose(null)}
            size="compact"
            style={styles.reset}
            variant="secondary"
          />
        )
      }
      SectionSeparatorComponent={SectionGap}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyExtractor={(category) => category}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      renderItem={({ index, item: category, section }) => (
        <GroupedRow
          isFirst={index === 0}
          isLast={index === section.data.length - 1}
          separatorInset={ICON_INSET}
        >
          <CategoryRow
            category={category}
            isSelected={category === transaction.category}
            onPress={() => {
              if (category === transaction.category) {
                router.back();
              } else {
                choose(category);
              }
            }}
          />
        </GroupedRow>
      )}
      renderSectionHeader={({ section }) => (
        <Text
          accessibilityRole="header"
          size="footnote"
          style={styles.header}
          tone="muted"
          weight="medium"
        >
          {section.title}
        </Text>
      )}
      sections={sections}
      stickySectionHeadersEnabled={false}
      style={{ backgroundColor: colors.nativeGround }}
    />
  );
};

export const TransactionCategoryPage = () => {
  const { transactionId } = useLocalSearchParams<{ transactionId: string }>();
  const query = useQuery(transactionQueryOptions(transactionId));
  const [search, setSearch] = useState("");

  const body = () => {
    if (query.data) {
      return <CategoryPicker query={search} transaction={query.data} />;
    }

    return query.isPending ? (
      <TransactionSkeleton />
    ) : (
      <TransactionProblem query={query} />
    );
  };

  return (
    <>
      <SheetHeader title={m.budget_detail_category_label()} />
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            autoCapitalize: "none",
            hideNavigationBar: false,
            hideWhenScrolling: false,
            onCancelButtonPress: () => setSearch(""),
            onChangeText: ({ nativeEvent }) => setSearch(nativeEvent.text),
            onClose: () => setSearch(""),
            placeholder: m.budget_category_search_placeholder(),
            placement: "stacked",
          },
        }}
      />
      {body()}
    </>
  );
};
