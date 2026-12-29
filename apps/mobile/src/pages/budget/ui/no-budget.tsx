import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { BrandAvatar, Button, Text } from "@/shared/ui";

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  button: { alignSelf: "stretch", marginTop: 24 },
  message: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 72,
  },
  text: { marginTop: 8, textAlign: "center" },
  title: { marginTop: 20, textAlign: "center" },
});

export const NoBudget = () => {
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
        {m.mobile_budget_none_title()}
      </Text>
      <Text size="paragraph" style={styles.text} tone="muted">
        {m.mobile_budget_none_text()}
      </Text>
      <Button
        label={m.widget_budgets_set_up()}
        onPress={() => router.push("/budget/edit")}
        style={styles.button}
      />
    </View>
  );
};
