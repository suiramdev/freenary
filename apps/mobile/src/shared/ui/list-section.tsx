import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { RowGroup } from "./surface";
import { Text } from "./text";

const styles = StyleSheet.create({
  content: { gap: 24, paddingBottom: 40, paddingHorizontal: 16, paddingTop: 8 },
  heading: { alignItems: "center", flexDirection: "row" },
  note: { paddingHorizontal: 16 },
  section: { gap: 8 },
  title: { flex: 1, paddingHorizontal: 16 },
});

const PLAIN_INSET = 16;
const ICON_INSET = 50;

export const ListScreen = ({ children }: { children: ReactNode }) => {
  const colors = useColors();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.nativeGround }}
    >
      {children}
    </ScrollView>
  );
};

export const ListSection = ({
  action,
  children,
  footer,
  hasIcons = false,
  title,
}: {
  action?: ReactNode;
  children: ReactNode;
  footer?: string;
  hasIcons?: boolean;
  title?: string;
}) => (
  <View style={styles.section}>
    {title ? (
      <View style={styles.heading}>
        <Text
          accessibilityRole="header"
          size="footnote"
          style={styles.title}
          tone="muted"
          weight="medium"
        >
          {title}
        </Text>
        {action}
      </View>
    ) : null}
    <RowGroup separatorInset={hasIcons ? ICON_INSET : PLAIN_INSET}>
      {children}
    </RowGroup>
    {footer ? (
      <Text size="footnote" style={styles.note} tone="muted">
        {footer}
      </Text>
    ) : null}
  </View>
);
