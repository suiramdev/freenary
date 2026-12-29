import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

import {
  callbackParamsOf,
  exchangeBankAnswer,
} from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, ListMessage, SheetHeader, Text } from "@/shared/ui";

import { ConnectedBank } from "./connected-bank";

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  content: { paddingBottom: 40, paddingHorizontal: 16, paddingTop: 24 },
  waiting: { alignItems: "center", gap: 20, paddingTop: 96 },
});

const PROBLEMS = {
  declined: m.bank_callback_declined,
  failed: m.bank_callback_failed,
  incomplete: m.bank_callback_incomplete,
};

const Waiting = () => (
  <View accessibilityLiveRegion="polite" accessible style={styles.waiting}>
    <BrandAvatar isAnimated size={AVATAR_SIZE} state="loading" />
    <Text tone="muted">{m.bank_callback_loading()}</Text>
  </View>
);

export const BankCallbackPage = () => {
  const colors = useColors();
  const router = useRouter();
  const { params, providerId } = callbackParamsOf(useLocalSearchParams());
  const { data: answer } = useQuery({
    meta: { keepOffline: false },
    queryFn: () => exchangeBankAnswer(providerId, params),
    queryKey: ["bank-answer", providerId, params],
    staleTime: Number.POSITIVE_INFINITY,
  });

  const leave = () => router.dismissTo("/wealth");

  const outcome = () => {
    if (answer === undefined) {
      return <Waiting />;
    }

    return answer.kind === "connected" ? (
      <ConnectedBank answer={answer} onDone={leave} />
    ) : (
      <ListMessage
        action={{
          label: m.mobile_bank_choose_other(),
          onPress: () => router.replace("/connect-bank"),
        }}
        icon="circle-alert"
        title={PROBLEMS[answer.kind]()}
      />
    );
  };

  return (
    <>
      <SheetHeader
        onClose={leave}
        title={
          answer?.kind === "connected"
            ? answer.institutionName
            : m.settings_bank_accounts_connect()
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: colors.nativeGround }}
      >
        {outcome()}
      </ScrollView>
    </>
  );
};
