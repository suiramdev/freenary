import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  changeTransactionFilters,
  currentTransactionFilters,
  hasActiveFilters,
  NO_TRANSACTION_FILTERS,
} from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { RowGroup, SheetHeader, ValueRow } from "@/shared/ui";

import { FilterFields } from "./filter-fields";
import { SavedFilters } from "./saved-filters";

const styles = StyleSheet.create({
  content: { gap: 22, padding: 16, paddingBottom: 48 },
});

export const TransactionFiltersPage = () => {
  const router = useRouter();
  const colors = useColors();
  const [draft, setDraft] = useState(currentTransactionFilters);
  const canClear = hasActiveFilters(draft) || draft.search !== "";

  return (
    <>
      <SheetHeader
        submit={{
          label: m.mobile_transactions_apply(),
          onPress: () => {
            changeTransactionFilters(draft);
            router.back();
          },
        }}
        title={m.mobile_transactions_filters_title()}
      />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.nativeGround }}
      >
        <FilterFields draft={draft} onChange={setDraft} />
        <SavedFilters
          draft={draft}
          onApply={({ filters, search }) =>
            setDraft({ ...NO_TRANSACTION_FILTERS, filters, search })
          }
        />
        {canClear ? (
          <RowGroup>
            <Pressable
              accessibilityRole="button"
              onPress={() => setDraft(NO_TRANSACTION_FILTERS)}
            >
              <ValueRow
                label={m.budget_filter_clear_all()}
                tone="destructive"
              />
            </Pressable>
          </RowGroup>
        ) : null}
      </KeyboardAwareScrollView>
    </>
  );
};
