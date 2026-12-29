import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/shared/theme";
import { ScreenHeading } from "@/shared/ui";

const FOOTER_GAP = 12;

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: 22,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  footer: { gap: 6, paddingHorizontal: 24, paddingTop: 8 },
  heading: { paddingHorizontal: 8 },
  screen: { flex: 1 },
});

export const StepHeading = ({
  text,
  title,
}: {
  text: string;
  title: string;
}) => (
  <View style={styles.heading}>
    <ScreenHeading text={text} title={title} />
  </View>
);

export const StepFrame = ({
  children,
  footer,
}: {
  children: ReactNode;
  footer: ReactNode;
}) => {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      {children}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, FOOTER_GAP) },
        ]}
      >
        {footer}
      </View>
    </View>
  );
};

export const StepScreen = ({
  children,
  footer,
  text,
  title,
}: {
  children: ReactNode;
  footer: ReactNode;
  text: string;
  title: string;
}) => (
  <StepFrame footer={footer}>
    <KeyboardAwareScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <StepHeading text={text} title={title} />
      {children}
    </KeyboardAwareScrollView>
  </StepFrame>
);
