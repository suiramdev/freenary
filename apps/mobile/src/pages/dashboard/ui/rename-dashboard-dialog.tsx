import { DASHBOARD_TITLE_CHARS } from "@freenary/domain/dashboard-widgets";
import { useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Button, Field, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { flexDirection: "row", gap: 10 },
  dialog: { borderRadius: 32, gap: 16, padding: 20 },
  scrim: { flex: 1, justifyContent: "center", padding: 28 },
});

export const RenameDashboardDialog = ({
  isOpen,
  isSaving,
  onClose,
  onRename,
  title,
}: {
  isOpen: boolean;
  isSaving: boolean;
  onClose: () => void;
  onRename: (title: string) => void;
  title: string;
}) => {
  const colors = useColors();
  const [name, setName] = useState(title);
  const [isTouched, setIsTouched] = useState(false);
  const trimmed = name.trim();
  const isEmpty = trimmed === "";

  const handleSave = () => {
    setIsTouched(true);

    if (!isEmpty) {
      onRename(trimmed);
    }
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      onShow={() => {
        setName(title);
        setIsTouched(false);
      }}
      statusBarTranslucent
      transparent
      visible={isOpen}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.scrim, { backgroundColor: colors.nativeScrim }]}
      >
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: colors.nativeAlert }]}
        >
          <Text accessibilityRole="header" size="headline" weight="semibold">
            {m.dashboard_rename_title()}
          </Text>
          <Field
            autoFocus
            error={
              isTouched && isEmpty ? m.dashboard_rename_required() : undefined
            }
            label={m.dashboard_rename_label()}
            maxLength={DASHBOARD_TITLE_CHARS}
            onChangeText={setName}
            onSubmitEditing={handleSave}
            returnKeyType="done"
            value={name}
          />
          <View style={styles.actions}>
            <Button
              label={m.mobile_dashboard_rename_cancel()}
              onPress={onClose}
              style={styles.action}
              variant="secondary"
            />
            <Button
              label={m.dashboard_rename_confirm()}
              loading={isSaving}
              onPress={handleSave}
              style={styles.action}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
