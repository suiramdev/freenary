import { StyleSheet } from "react-native";

import { Text } from "@/shared/ui";

const styles = StyleSheet.create({
  title: { paddingBottom: 7, paddingHorizontal: 16, paddingTop: 16 },
});

export const SectionTitle = ({ children }: { children: string }) => (
  <Text
    accessibilityRole="header"
    size="footnote"
    style={styles.title}
    tone="muted"
  >
    {children}
  </Text>
);
