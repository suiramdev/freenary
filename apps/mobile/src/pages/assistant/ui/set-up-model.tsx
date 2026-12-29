import { showsSubscriptionSettings } from "@freenary/app-model/assistant-subscription-choice";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { assistantStatusQueryOptions } from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";
import { BrandAvatar, Button, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  action: { alignSelf: "stretch", marginTop: 16 },
  centered: { textAlign: "center" },
  screen: {
    alignItems: "center",
    flexGrow: 1,
    gap: 8,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 116,
  },
  title: { marginTop: 12, textAlign: "center" },
});

const AVATAR_SIZE = 72;

export const SetUpModel = () => {
  const router = useRouter();
  const status = useQuery(assistantStatusQueryOptions());
  const canConnect = showsSubscriptionSettings(status.data);

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={styles.screen}
      contentInsetAdjustmentBehavior="never"
    >
      <BrandAvatar isAnimated size={AVATAR_SIZE} />
      <Text
        accessibilityRole="header"
        size="section"
        style={styles.title}
        weight="semibold"
      >
        {m.mobile_ask_set_up_title()}
      </Text>
      <Text size="paragraph" style={styles.centered} tone="muted">
        {canConnect
          ? m.mobile_ask_set_up_text()
          : m.mobile_ask_set_up_operator()}
      </Text>
      {canConnect ? (
        <Button
          label={m.mobile_ask_set_up_action()}
          onPress={() => router.push("/settings/assistant")}
          style={styles.action}
        />
      ) : null}
    </ScrollView>
  );
};
