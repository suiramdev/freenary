import { StyleSheet, View } from "react-native";

import { BrandAvatar } from "./brand-avatar";
import { Button } from "./button";
import type { HeaderAction } from "./surface";
import { Text } from "./text";

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  button: { alignSelf: "stretch", marginTop: 24 },
  state: { alignItems: "center", paddingHorizontal: 16, paddingTop: 96 },
  text: { marginTop: 8, textAlign: "center" },
  title: { marginTop: 20, textAlign: "center" },
});

export const EmptyState = ({
  action,
  text,
  title,
}: {
  action?: HeaderAction;
  text: string;
  title: string;
}) => (
  <View style={styles.state}>
    <BrandAvatar isAnimated size={AVATAR_SIZE} />
    <Text
      accessibilityRole="header"
      size="section"
      style={styles.title}
      weight="semibold"
    >
      {title}
    </Text>
    <Text size="paragraph" style={styles.text} tone="muted">
      {text}
    </Text>
    {action ? <Button {...action} style={styles.button} /> : null}
  </View>
);
