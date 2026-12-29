import type { SubscriptionProviderId } from "@freenary/domain/assistant-subscription";
import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { useEffect, useState } from "react";
import { Linking } from "react-native";

import { SUBSCRIPTION_PROVIDER_NAMES } from "@/entities/assistant-subscription";
import { m } from "@/paraglide/messages.js";
import { orpc, queryClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import {
  Banner,
  Button,
  Field,
  FormScreen,
  SheetHeader,
  Text,
} from "@/shared/ui";

import {
  SUBSCRIPTION_TEXTS,
  subscriptionErrorText,
} from "../lib/subscription-texts";

const MAX_PASTED_CHARS = 8192;

const openSignIn = {
  anthropic: (url: string) => {
    void openBrowserAsync(url);
  },
  openai: (url: string) => {
    void Linking.openURL(url);
  },
} satisfies Record<SubscriptionProviderId, (url: string) => void>;

export const SubscriptionPage = () => {
  const router = useRouter();
  const { provider = "anthropic" } = useLocalSearchParams<{
    provider?: SubscriptionProviderId;
  }>();

  const texts = SUBSCRIPTION_TEXTS[provider];
  const company = SUBSCRIPTION_PROVIDER_NAMES[provider].company();
  const product = SUBSCRIPTION_PROVIDER_NAMES[provider].product();
  const [pasted, setPasted] = useState("");

  const { mutate: start, ...starting } = useMutation(
    orpc.assistant.startConnection.mutationOptions({
      meta: { errorShownInline: true },
      onSuccess: ({ authorizationUrl }) => {
        openSignIn[provider](authorizationUrl);
      },
    })
  );

  const completing = useMutation(
    orpc.assistant.completeConnection.mutationOptions({
      meta: { errorShownInline: true },
      onSuccess: async () => {
        router.back();
        showToast({
          text: m.assistant_subscription_connected_toast({ product }),
          tone: "success",
        });

        await queryClient.invalidateQueries({ queryKey: orpc.assistant.key() });
      },
    })
  );

  useEffect(() => start({ provider }), [provider, start]);

  const authorizationUrl = starting.data?.authorizationUrl;
  const answer = pasted.trim();

  const finish = () => {
    if (answer !== "") {
      completing.mutate({ pasted: answer, provider });
    }
  };

  return (
    <FormScreen>
      <SheetHeader title={m.assistant_subscription_dialog_title({ product })} />
      {starting.isError ? (
        <Banner
          action={{
            label: m.settings_retry(),
            onPress: () => start({ provider }),
          }}
          title={subscriptionErrorText(starting.error)}
          tone="error"
        />
      ) : null}
      <Text tone="muted">{texts.steps()}</Text>
      <Field
        autoCapitalize="none"
        autoCorrect={false}
        error={
          completing.isError
            ? subscriptionErrorText(completing.error)
            : undefined
        }
        label={texts.label()}
        maxLength={MAX_PASTED_CHARS}
        onChangeText={(typed) => {
          setPasted(typed);
          completing.reset();
        }}
        onSubmitEditing={finish}
        placeholder={texts.placeholder()}
        spellCheck={false}
        testID="subscription-code"
        value={pasted}
      />
      <Button
        disabled={answer === "" || authorizationUrl === undefined}
        label={m.assistant_subscription_finish()}
        loading={completing.isPending}
        onPress={finish}
      />
      <Button
        disabled={authorizationUrl === undefined}
        label={m.assistant_subscription_open_page({ company })}
        loading={starting.isPending}
        onPress={() => {
          if (authorizationUrl !== undefined) {
            openSignIn[provider](authorizationUrl);
          }
        }}
        variant="secondary"
      />
    </FormScreen>
  );
};
