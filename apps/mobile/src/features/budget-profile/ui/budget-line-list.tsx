import type { BudgetLineKind } from "@freenary/domain/budget-profile";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { categoryGroupLabel, useCategories } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { RowGroup, Text, ValueRow } from "@/shared/ui";

import { lineKindOf } from "../lib/budget-lines";
import type { BudgetProfileEditor } from "../model/use-budget-profile-editor";
import { BudgetLineRow } from "./budget-line-row";

const ICON_INSET = 60;

const styles = StyleSheet.create({
  hint: { marginTop: -12, paddingHorizontal: 16 },
  note: { paddingHorizontal: 16 },
  section: { gap: 8 },
  sections: { gap: 22 },
});

const OTHER_SECTIONS = [
  { group: "income", kind: "REVENUE" },
  { group: "investments", kind: "INVESTMENT" },
] as const;

const Section = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) => (
  <View style={styles.section}>
    <View style={styles.note}>
      <Text
        accessibilityRole="header"
        size="footnote"
        tone="muted"
        weight="medium"
      >
        {title}
      </Text>
    </View>
    <RowGroup separatorInset={ICON_INSET}>{children}</RowGroup>
  </View>
);

export const BudgetLineList = ({
  editor,
  onAdd,
  showsProblems,
  title,
}: {
  editor: BudgetProfileEditor;
  onAdd: () => void;
  showsProblems: boolean;
  title: string;
}) => {
  const categories = useCategories();
  const { changeAmount, currency, lines, removeLine } = editor;

  const rowsOf = (kind: BudgetLineKind) =>
    lines.flatMap((line) =>
      lineKindOf(line.categoryKey, categories) === kind
        ? [
            <BudgetLineRow
              currency={currency}
              key={line.id}
              line={line}
              onChangeAmount={(amountInput) =>
                changeAmount(line.id, amountInput)
              }
              onRemove={() => removeLine(line.id)}
              showsProblem={showsProblems}
            />,
          ]
        : []
    );

  return (
    <View style={styles.sections}>
      <Section title={title}>
        {rowsOf("OUTGOING")}
        <Pressable accessibilityRole="button" onPress={onAdd}>
          <ValueRow label={m.mobile_budget_add_category()} tone="tint" />
        </Pressable>
      </Section>
      {OTHER_SECTIONS.map(({ group, kind }) => {
        const rows = rowsOf(kind);

        return rows.length > 0 ? (
          <Section key={kind} title={categoryGroupLabel(group)}>
            {rows}
          </Section>
        ) : null;
      })}
      {lines.length > 0 ? (
        <View style={styles.hint}>
          <Text size="footnote" tone="muted">
            {m.mobile_budget_swipe_hint()}
          </Text>
        </View>
      ) : null}
    </View>
  );
};
