import { minorAmountOf } from "@freenary/app-model/amount-input";
import { useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import { CategoryIcon, useCategoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { ON_HERO, useColors } from "@/shared/theme";
import { FONT_FAMILY, Text } from "@/shared/ui";

import { lineProblemOf } from "../lib/budget-lines";
import type { BudgetLineDraft, LineProblem } from "../lib/budget-lines";

const ICON_SIZE = 32;
const MAX_SCALE = 1.6;
const NEW_LINE_PREFIX = "new:";

const styles = StyleSheet.create({
  amount: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    fontVariant: ["stylistic-two", "stylistic-three", "tabular-nums"],
    minHeight: 44,
    minWidth: 96,
    paddingVertical: 0,
    textAlign: "right",
  },
  content: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 4 },
  error: { paddingBottom: 6, textAlign: "right" },
  formatted: {
    alignItems: "flex-end",
    justifyContent: "center",
    minHeight: 44,
  },
  hidden: { inset: 0, opacity: 0, position: "absolute" },
  label: { flex: 1 },
  line: { alignItems: "center", flexDirection: "row", gap: 12 },
  remove: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 92,
    paddingHorizontal: 16,
  },
});

const PROBLEM_TEXT = {
  invalid: m.settings_line_error_amount,
  "too-large": m.settings_line_error_amount_too_large,
} satisfies Record<LineProblem, () => string>;

const RemoveAction = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.remove, { backgroundColor: colors.destructive }]}
    >
      <Text size="callout" style={{ color: ON_HERO }} weight="medium">
        {m.mobile_budget_remove()}
      </Text>
    </Pressable>
  );
};

export const BudgetLineRow = ({
  currency,
  line,
  onChangeAmount,
  onRemove,
  showsProblem,
}: {
  currency: string;
  line: BudgetLineDraft;
  onChangeAmount: (amountInput: string) => void;
  onRemove: () => void;
  showsProblem: boolean;
}) => {
  const colors = useColors();
  const labelOf = useCategoryLabel();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const isDragged = useRef(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisited, setIsVisited] = useState(false);
  const categoryName = labelOf(line.categoryKey);
  const name = line.label || categoryName;
  const removeLabel = m.settings_line_remove({ label: name });
  const problem = lineProblemOf(line, currency);
  const showsFormatted = !isFocused && problem === null;
  const isProblemShown =
    problem !== null && (showsProblem || (isVisited && !isFocused));

  return (
    <ReanimatedSwipeable
      onSwipeableOpenStartDrag={() => {
        isDragged.current = true;
      }}
      overshootRight={false}
      renderRightActions={() => (
        <RemoveAction label={removeLabel} onPress={onRemove} />
      )}
    >
      <Pressable
        accessible={false}
        onPress={() => {
          if (!isDragged.current) {
            input.current?.focus();
          }
        }}
        onPressIn={() => {
          isDragged.current = false;
        }}
        style={[styles.content, { backgroundColor: colors.nativeGroup }]}
      >
        <View style={styles.line}>
          <CategoryIcon category={line.categoryKey} size={ICON_SIZE} />
          <View
            accessibilityActions={[{ label: removeLabel, name: "remove" }]}
            accessible
            onAccessibilityAction={onRemove}
            style={styles.label}
          >
            <Text>{name}</Text>
            {line.label ? (
              <Text size="footnote" tone="muted">
                {categoryName}
              </Text>
            ) : null}
          </View>
          <View>
            <TextInput
              accessibilityHint={problem ? PROBLEM_TEXT[problem]() : undefined}
              accessibilityLabel={`${name}, ${m.settings_line_amount_label()}`}
              autoFocus={
                line.id.startsWith(NEW_LINE_PREFIX) && line.amountInput === ""
              }
              cursorColor={colors.nativeTint}
              keyboardType="decimal-pad"
              maxFontSizeMultiplier={MAX_SCALE}
              onBlur={() => {
                setIsFocused(false);
                setIsVisited(true);
              }}
              onChangeText={onChangeAmount}
              onFocus={() => setIsFocused(true)}
              placeholder={formatCurrency(0, currency)}
              placeholderTextColor={colors.mutedForeground}
              pointerEvents={isFocused ? "auto" : "none"}
              ref={input}
              selectTextOnFocus
              selectionColor={colors.nativeTint}
              style={[
                styles.amount,
                { color: colors.foreground },
                showsFormatted && styles.hidden,
              ]}
              value={line.amountInput}
            />
            {showsFormatted ? (
              <View pointerEvents="none" style={styles.formatted}>
                <Text accessible={false} tabular tone="muted">
                  {formatCurrency(
                    minorAmountOf(line.amountInput, currency),
                    currency
                  )}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        {isProblemShown ? (
          <Text
            accessibilityLiveRegion="polite"
            size="footnote"
            style={styles.error}
            tone="destructive"
          >
            {PROBLEM_TEXT[problem]()}
          </Text>
        ) : null}
      </Pressable>
    </ReanimatedSwipeable>
  );
};
