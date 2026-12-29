import type { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import {
  CategoryIcon,
  categoryLabel,
} from "@/entities/category/@x/transaction";
import { ContextMenu, Text } from "@/shared/ui";
import type { MenuAction } from "@/shared/ui";

import { isExcluded, transactionTitle } from "../model/transaction";
import type { Transaction } from "../model/transaction";
import {
  transactionAmountText,
  transactionNote,
  transactionSpokenLabel,
} from "../model/transaction-labels";

const LARGE_FONT_SCALE = 1.3;

const NO_ACTIONS: readonly MenuAction[] = [];

const styles = StyleSheet.create({
  amount: { alignItems: "flex-end", flexShrink: 0, maxWidth: "50%" },
  excluded: { textDecorationLine: "line-through" },
  names: { flex: 1, gap: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
});

const amountTone = (transaction: Transaction) => {
  if (isExcluded(transaction)) {
    return "muted";
  }

  return transaction.amount > 0 ? "success" : "default";
};

const TransactionRowContent = ({
  meta,
  transaction,
}: {
  meta?: string;
  transaction: Transaction;
}) => {
  const note = transactionNote(transaction);
  const { fontScale } = useWindowDimensions();
  const nameLines = fontScale > LARGE_FONT_SCALE ? 2 : 1;

  return (
    <View style={styles.row}>
      <CategoryIcon category={transaction.category} />
      <View style={styles.names}>
        <Text numberOfLines={nameLines} weight="medium">
          {transactionTitle(transaction)}
        </Text>
        <Text numberOfLines={nameLines} size="footnote" tone="muted">
          {meta ?? categoryLabel(transaction.category)}
        </Text>
      </View>
      <View style={styles.amount}>
        <Text
          numberOfLines={1}
          style={isExcluded(transaction) && styles.excluded}
          tabular
          tone={amountTone(transaction)}
          weight="medium"
        >
          {transactionAmountText(transaction)}
        </Text>
        {note === null ? null : (
          <Text numberOfLines={1} size="footnote" tabular tone="muted">
            {note}
          </Text>
        )}
      </View>
    </View>
  );
};

export const TransactionRow = ({
  actions = NO_ACTIONS,
  meta,
  onPress,
  transaction,
}: {
  actions?: readonly MenuAction[];
  meta?: string;
  onPress?: () => void;
  transaction: Transaction;
}): ReactNode => {
  const label = transactionSpokenLabel(transaction);
  const content = (
    <TransactionRowContent meta={meta} transaction={transaction} />
  );

  if (actions.length > 0) {
    return (
      <ContextMenu actions={actions} label={label} onPress={onPress}>
        {content}
      </ContextMenu>
    );
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={onPress === undefined}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
};
