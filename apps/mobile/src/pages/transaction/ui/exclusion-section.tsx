import { MAX_EXCLUSION_REASON_LENGTH } from "@freenary/domain/exclusion-scope";
import { useState } from "react";
import { StyleSheet, Switch, TextInput, View } from "react-native";

import type { Transaction } from "@/entities/transaction";
import {
  exclusionChoicesOf,
  useExclusionChange,
} from "@/features/transaction-edit";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { FONT_FAMILY, RowGroup, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  hint: { paddingHorizontal: 16 },
  input: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 16,
  },
  label: { flex: 1 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  section: { gap: 8 },
});

const SwitchRow = ({
  isDisabled,
  isOn,
  label,
  onChange,
}: {
  isDisabled: boolean;
  isOn: boolean;
  label: string;
  onChange: (isOn: boolean) => void;
}) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Switch
      accessibilityLabel={label}
      disabled={isDisabled}
      onValueChange={onChange}
      value={isOn}
    />
  </View>
);

const ReasonInput = ({
  onSave,
  reason,
}: {
  onSave: (reason: string | null) => void;
  reason: string;
}) => {
  const colors = useColors();
  const [draft, setDraft] = useState(reason);

  const save = () => {
    const trimmed = draft.trim();

    if (trimmed !== reason) {
      onSave(trimmed === "" ? null : trimmed);
    }
  };

  return (
    <TextInput
      accessibilityLabel={m.exclusion_reason_label()}
      cursorColor={colors.nativeTint}
      maxLength={MAX_EXCLUSION_REASON_LENGTH}
      onBlur={save}
      onChangeText={setDraft}
      placeholder={m.exclusion_reason_label()}
      placeholderTextColor={colors.mutedForeground}
      returnKeyType="done"
      selectionColor={colors.nativeTint}
      style={[styles.input, { color: colors.foreground }]}
      value={draft}
    />
  );
};

const hintText = ({ exclusion, exclusionReason }: Transaction): string => {
  if (exclusion === "ACCOUNT") {
    return exclusionReason
      ? `${m.budget_detail_excluded_account()} ${m.exclusion_reason_value({ reason: exclusionReason })}`
      : m.budget_detail_excluded_account();
  }

  return exclusion === "MERCHANT"
    ? m.budget_detail_excluded_merchant()
    : m.mobile_transaction_exclusion_hint();
};

export const ExclusionSection = ({
  transaction,
}: {
  transaction: Transaction;
}) => {
  const change = useExclusionChange(transaction);
  const choices = exclusionChoicesOf(transaction);
  const excludedBy = transaction.exclusion ?? null;
  const scope = excludedBy === "MERCHANT" ? "merchant" : "transaction";

  if (!choices.transaction.isOffered && excludedBy === null) {
    return null;
  }

  return (
    <View style={styles.section}>
      <RowGroup>
        <SwitchRow
          isDisabled={!choices.transaction.isOffered}
          isOn={choices.transaction.isExcluded}
          label={m.budget_detail_exclude_label()}
          onChange={(isExcluded) =>
            change.mutate({ isExcluded, scope: "transaction" })
          }
        />
        {choices.merchant.isOffered ? (
          <SwitchRow
            isDisabled={false}
            isOn={choices.merchant.isExcluded}
            label={m.budget_detail_exclude_merchant()}
            onChange={(isExcluded) =>
              change.mutate({ isExcluded, scope: "merchant" })
            }
          />
        ) : null}
        {excludedBy === "TRANSACTION" || excludedBy === "MERCHANT" ? (
          <ReasonInput
            key={transaction.exclusionReason}
            onSave={(reason) =>
              change.mutate({ isExcluded: true, reason, scope })
            }
            reason={transaction.exclusionReason ?? ""}
          />
        ) : null}
      </RowGroup>
      <View style={styles.hint}>
        <Text size="footnote" tone="muted">
          {hintText(transaction)}
        </Text>
      </View>
    </View>
  );
};
