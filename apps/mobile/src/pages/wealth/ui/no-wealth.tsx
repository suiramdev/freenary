import { Stack, useRouter } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, Button, Text } from "@/shared/ui";

import { AddMenu } from "./add-menu";

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  button: { alignSelf: "stretch", marginTop: 24 },
  centered: { textAlign: "center" },
  content: {
    alignItems: "center",
    flexGrow: 1,

    paddingBottom: 120,
    paddingHorizontal: 32,
    paddingTop: 112,
  },
  note: { marginTop: 12, textAlign: "center" },
  text: { marginTop: 8, textAlign: "center" },
  title: { marginTop: 20, textAlign: "center" },
});

const renderHeaderMenu = () => <AddMenu surface="bar" />;

export const NoWealth = () => {
  const colors = useColors();
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: true,
          headerRight: renderHeaderMenu,
          headerShown: true,
          title: m.nav_wealth(),
        }}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: colors.nativeGround }}
      >
        <BrandAvatar isAnimated size={AVATAR_SIZE} />
        <Text
          accessibilityRole="header"
          size="section"
          style={styles.title}
          weight="semibold"
        >
          {m.budget_no_account_title()}
        </Text>
        <Text size="paragraph" style={styles.text} tone="muted">
          {m.mobile_wealth_empty_text()}
        </Text>
        <Button
          label={m.settings_bank_accounts_connect()}
          onPress={() => router.push("/connect-bank")}
          style={styles.button}
        />
        <Text size="footnote" style={styles.note} tone="muted">
          {m.mobile_wealth_empty_note()}
        </Text>
      </ScrollView>
    </>
  );
};
