import { MAX_SAVED_FILTER_NAME_LENGTH } from "@freenary/domain/transaction-filters";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import type { SavedFilter } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { ON_HERO, useColors } from "@/shared/theme";
import { Button, FONT_FAMILY, Text, ValueRow } from "@/shared/ui";

const styles = StyleSheet.create({
  actions: { flexDirection: "row" },
  editor: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingEnd: 8,
    paddingStart: 16,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 44,
  },
  pressed: { opacity: 0.6 },
  swipeAction: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 92,
    paddingHorizontal: 16,
  },
});

export const FilterNameEditor = ({
  initialName = "",
  onCancel,
  onSubmit,
}: {
  initialName?: string;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) => {
  const colors = useColors();
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();

  const submit = () => {
    if (trimmed === "" || trimmed === initialName) {
      onCancel();

      return;
    }

    onSubmit(trimmed);
  };

  return (
    <View style={styles.editor}>
      <TextInput
        accessibilityLabel={m.mobile_transactions_saved_name()}
        autoFocus
        cursorColor={colors.nativeTint}
        maxLength={MAX_SAVED_FILTER_NAME_LENGTH}
        onChangeText={setName}
        onSubmitEditing={submit}
        placeholder={m.budget_saved_filter_name_placeholder()}
        placeholderTextColor={colors.mutedForeground}
        returnKeyType="done"
        selectionColor={colors.nativeTint}
        style={[styles.input, { color: colors.foreground }]}
        value={name}
      />
      <Button
        label={
          trimmed === ""
            ? m.mobile_transactions_saved_cancel()
            : m.budget_saved_filter_save_button()
        }
        onPress={submit}
        size="compact"
        variant="secondary"
      />
    </View>
  );
};

const SwipeAction = ({
  color,
  label,
  onPress,
}: {
  color: string;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={[styles.swipeAction, { backgroundColor: color }]}
  >
    <Text size="callout" style={{ color: ON_HERO }} weight="medium">
      {label}
    </Text>
  </Pressable>
);

export const SavedFilterRow = ({
  isApplied,
  onApply,
  onRemove,
  onRename,
  saved,
}: {
  isApplied: boolean;
  onApply: () => void;
  onRemove: () => void;
  onRename: (name: string) => void;
  saved: SavedFilter;
}) => {
  const colors = useColors();
  const [isRenaming, setIsRenaming] = useState(false);
  const isSwiped = useRef(false);

  if (isRenaming) {
    return (
      <FilterNameEditor
        initialName={saved.name}
        onCancel={() => setIsRenaming(false)}
        onSubmit={(name) => {
          setIsRenaming(false);
          onRename(name);
        }}
      />
    );
  }

  const swipeActions = [
    {
      color: colors.chartGrey,
      label: m.mobile_transactions_saved_rename(),
      onPress: () => setIsRenaming(true),
    },
    {
      color: colors.destructive,
      label: m.mobile_transactions_saved_delete(),
      onPress: onRemove,
    },
  ];

  return (
    <ReanimatedSwipeable
      onSwipeableClose={() => {
        isSwiped.current = false;
      }}
      onSwipeableOpenStartDrag={() => {
        isSwiped.current = true;
      }}
      overshootRight={false}
      renderRightActions={() => (
        <View style={styles.actions}>
          {swipeActions.map((action) => (
            <SwipeAction {...action} key={action.label} />
          ))}
        </View>
      )}
    >
      <Pressable
        accessibilityActions={swipeActions.map(({ label }) => ({
          label,
          name: label,
        }))}
        accessibilityLabel={saved.name}
        accessibilityRole="button"
        accessibilityState={{ selected: isApplied }}
        onAccessibilityAction={({ nativeEvent }) => {
          swipeActions
            .find(({ label }) => label === nativeEvent.actionName)
            ?.onPress();
        }}
        onPress={() => {
          if (!isSwiped.current) {
            onApply();
          }
        }}
        style={({ pressed }) => [
          { backgroundColor: colors.nativeGroup },
          pressed && styles.pressed,
        ]}
      >
        <ValueRow
          accessory={isApplied ? "check" : undefined}
          accessoryTone="tint"
          label={saved.name}
        />
      </Pressable>
    </ReanimatedSwipeable>
  );
};
