import { searchKey } from "@freenary/app-model/transaction-filter-list";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useSavedFilters } from "@/features/transaction-filter";
import type {
  SavedFilter,
  TransactionFilters,
} from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { RowGroup, Skeleton, Text, ValueRow } from "@/shared/ui";

import { FilterNameEditor, SavedFilterRow } from "./saved-filter-row";

const styles = StyleSheet.create({
  note: { paddingHorizontal: 16 },
  section: { gap: 8 },
});

const SaveRow = ({ onSave }: { onSave: (name: string) => void }) => {
  const [isNaming, setIsNaming] = useState(false);

  if (isNaming) {
    return (
      <FilterNameEditor
        onCancel={() => setIsNaming(false)}
        onSubmit={(name) => {
          setIsNaming(false);
          onSave(name);
        }}
      />
    );
  }

  return (
    <Pressable accessibilityRole="button" onPress={() => setIsNaming(true)}>
      <ValueRow label={m.mobile_transactions_saved_save()} tone="tint" />
    </Pressable>
  );
};

const noteText = ({
  canSave,
  hasSaved,
  isError,
}: {
  canSave: boolean;
  hasSaved: boolean;
  isError: boolean;
}): string => {
  if (isError) {
    return m.budget_saved_filters_error();
  }

  if (hasSaved) {
    return m.mobile_transactions_saved_hint();
  }

  return canSave
    ? m.budget_saved_filters_empty()
    : m.budget_saved_filter_save_hint_empty();
};

export const SavedFilters = ({
  draft,
  onApply,
}: {
  draft: TransactionFilters;
  onApply: (saved: SavedFilter) => void;
}) => {
  const { isError, isPending, remove, rename, save, savedFilters } =
    useSavedFilters();

  const { filters, search } = draft;
  const currentKey = searchKey(filters, search);
  const canSave = filters.length > 0 || search.trim() !== "";
  const hasSaved = savedFilters.length > 0;

  return (
    <View style={styles.section}>
      <View style={styles.note}>
        <Text
          accessibilityRole="header"
          size="footnote"
          tone="muted"
          weight="medium"
        >
          {m.budget_saved_filters()}
        </Text>
      </View>
      {isPending && !isError ? <Skeleton height={52} radius={22} /> : null}
      {hasSaved || canSave ? (
        <RowGroup>
          {savedFilters.map((saved) => (
            <SavedFilterRow
              isApplied={searchKey(saved.filters, saved.search) === currentKey}
              key={saved.id}
              onApply={() => onApply(saved)}
              onRemove={() => remove(saved)}
              onRename={(name) => rename({ name, saved })}
              saved={saved}
            />
          ))}
          {canSave ? (
            <SaveRow onSave={(name) => save({ filters, name, search })} />
          ) : null}
        </RowGroup>
      ) : null}
      <View style={styles.note}>
        <Text size="footnote" tone="muted">
          {noteText({ canSave, hasSaved, isError })}
        </Text>
      </View>
    </View>
  );
};
