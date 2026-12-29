import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/shared/theme";

import { Text } from "./text";

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 18, paddingBottom: 24, paddingHorizontal: 24 },
  footer: { gap: 6, paddingHorizontal: 24, paddingTop: 8 },
  heading: { gap: 6 },
  screen: { flex: 1 },
});

const FOOTER_GAP = 12;
const TOP_GAP = 36;
const HEADER_GAP = 12;

export const FormScreen = ({
  children,
  footer,
  hasHeader = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  hasHeader?: boolean;
}) => {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: colors.nativeGround }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: hasHeader ? HEADER_GAP : insets.top + TOP_GAP },
        ]}
        contentInsetAdjustmentBehavior={hasHeader ? "automatic" : "never"}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, FOOTER_GAP) },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
};

export const ScreenHeading = ({
  text,
  title,
}: {
  text?: string;
  title: string;
}) => (
  <View style={styles.heading}>
    <Text accessibilityRole="header" size="title" weight="bold">
      {title}
    </Text>
    {text ? (
      <Text size="paragraph" tone="muted">
        {text}
      </Text>
    ) : null}
  </View>
);
