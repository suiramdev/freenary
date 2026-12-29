import type { BudgetMonthSetting } from "@freenary/domain/budget-month";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  BudgetMonthForm,
  useBudgetMonthSetting,
} from "@/features/budget-month";
import {
  BudgetLineList,
  CategoryPicker,
  useBudgetProfileEditor,
} from "@/features/budget-profile";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useColors } from "@/shared/theme";
import { ListMessage, SheetHeader, Skeleton, ValueRow } from "@/shared/ui";

const LINES_HEIGHT = 312;
const MONTH_HEIGHT = 104;

const styles = StyleSheet.create({
  content: { gap: 22, padding: 16, paddingBottom: 48 },
  loading: { gap: 22 },
});

const confirmDiscard = (onDiscard: () => void) => {
  Alert.alert(m.mobile_budget_discard_title(), undefined, [
    { style: "cancel", text: m.mobile_budget_discard_cancel() },
    {
      onPress: onDiscard,
      style: "destructive",
      text: m.mobile_budget_discard(),
    },
  ]);
};

const EditLoading = () => (
  <View
    accessibilityLabel={m.settings_budgeting_loading()}
    accessibilityState={{ busy: true }}
    accessible
    style={styles.loading}
  >
    <Skeleton height={LINES_HEIGHT} radius={22} />
    <Skeleton height={MONTH_HEIGHT} radius={22} />
  </View>
);

export const BudgetEditPage = () => {
  const router = useRouter();
  const colors = useColors();
  const editor = useBudgetProfileEditor();
  const month = useBudgetMonthSetting();
  const [draftMonth, setDraftMonth] = useState<BudgetMonthSetting | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const setting = draftMonth ?? month.setting;
  const isMonthChanged =
    draftMonth !== null &&
    JSON.stringify(draftMonth) !== JSON.stringify(month.query.data);

  const isDirty = editor.isDirty || isMonthChanged;
  const isLoaded = editor.query.data !== undefined && setting !== undefined;
  const isFailed = !isLoaded && (editor.query.isError || month.query.isError);

  if (isPicking) {
    return (
      <CategoryPicker
        onClose={() => setIsPicking(false)}
        onPick={(categoryKey) => {
          editor.addLine(categoryKey);
          setIsPicking(false);
        }}
        used={editor.lines.map(({ categoryKey }) => categoryKey)}
      />
    );
  }

  const save = async () => {
    const outcomes = await Promise.allSettled([
      isMonthChanged ? month.saveAsync(draftMonth) : null,
      editor.isDirty ? editor.saveAsync() : null,
    ]);

    if (outcomes.every(({ status }) => status === "fulfilled")) {
      router.back();
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);

    if (!editor.hasProblems) {
      void save();
    }
  };

  const handleClose = () => {
    if (isDirty) {
      confirmDiscard(router.back);
    } else {
      router.back();
    }
  };

  const body = () => {
    if (isFailed) {
      return (
        <ListMessage
          action={{
            label: m.query_error_retry(),
            loading: editor.query.isFetching || month.query.isFetching,
            onPress: () => {
              void editor.query.refetch();
              void month.query.refetch();
            },
          }}
          icon="circle-alert"
          title={m.settings_budget_load_error_title()}
        />
      );
    }

    if (!isLoaded) {
      return <EditLoading />;
    }

    return (
      <>
        <BudgetLineList
          editor={editor}
          onAdd={() => setIsPicking(true)}
          showsProblems={isSubmitted}
          title={m.mobile_budget_planned_per_month()}
        />
        <BudgetMonthForm
          label={m.mobile_budget_month_starts()}
          leading={
            <ValueRow
              label={m.mobile_budget_total()}
              value={formatCurrency(editor.plannedMinor, editor.currency)}
            />
          }
          onChange={setDraftMonth}
          value={setting}
        />
      </>
    );
  };

  return (
    <>
      <SheetHeader
        onClose={handleClose}
        submit={{
          isDisabled: !isLoaded || editor.isSaving || month.isSaving,
          label: m.mobile_budget_save(),
          onPress: handleSubmit,
        }}
        title={m.mobile_budget_edit_title()}
      />
      <Stack.Screen
        options={{
          gestureEnabled: !isDirty,
          headerSearchBarOptions: undefined,
        }}
      />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.nativeGround }}
      >
        {body()}
      </KeyboardAwareScrollView>
    </>
  );
};
