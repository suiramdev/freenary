import type { ReactNode } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Button, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { flexDirection: "row", gap: 10 },
  content: { gap: 16 },
  dialog: { borderRadius: 32, flexShrink: 1, gap: 16, padding: 20 },
  heading: { gap: 6 },
  scrim: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 64,
  },
});

export const FormDialog = ({
  children,
  confirmLabel,
  isBusy,
  onClose,
  onConfirm,
  text,
  title,
}: {
  children: ReactNode;
  confirmLabel: string;
  isBusy: boolean;
  onClose: () => void;
  onConfirm: () => void;
  text?: string;
  title: string;
}) => {
  const colors = useColors();

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.scrim, { backgroundColor: colors.nativeScrim }]}
      >
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: colors.nativeAlert }]}
        >
          <View style={styles.heading}>
            <Text accessibilityRole="header" size="headline" weight="semibold">
              {title}
            </Text>
            {text ? (
              <Text size="callout" tone="muted">
                {text}
              </Text>
            ) : null}
          </View>
          <ScrollView
            bounces={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          <View style={styles.actions}>
            <Button
              label={m.settings_cancel()}
              onPress={onClose}
              style={styles.action}
              variant="secondary"
            />
            <Button
              label={confirmLabel}
              loading={isBusy}
              onPress={onConfirm}
              style={styles.action}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
