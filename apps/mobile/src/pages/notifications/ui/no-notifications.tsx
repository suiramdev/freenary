import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { BrandAvatar, Button, Text } from "@/shared/ui";

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  button: { alignSelf: "stretch", marginTop: 24 },
  message: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingBottom: 96,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  text: { marginTop: 8, textAlign: "center" },
  title: { marginTop: 20, textAlign: "center" },
});

export const NoNotifications = () => {
  const router = useRouter();

  return (
    <View style={styles.message}>
      <BrandAvatar isAnimated size={AVATAR_SIZE} />
      <Text
        accessibilityRole="header"
        size="section"
        style={styles.title}
        weight="semibold"
      >
        {m.notifications_empty_title()}
      </Text>
      <Text size="paragraph" style={styles.text} tone="muted">
        {m.notifications_empty_description()}
      </Text>
      <Button
        label={m.mobile_notifications_choose()}
        onPress={() => {
          router.back();
          router.push("/settings/preferences");
        }}
        style={styles.button}
        variant="secondary"
      />
    </View>
  );
};
