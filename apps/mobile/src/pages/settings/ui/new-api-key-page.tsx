import {
  API_KEY_EXPIRY_CHOICES,
  DEFAULT_API_KEY_EXPIRY,
  expiresInSecondsOf,
} from "@freenary/app-model/api-key-expiry";
import type { ApiKeyExpiryChoice } from "@freenary/app-model/api-key-expiry";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import {
  Button,
  Form,
  FormField,
  FormPicker,
  FormScreen,
  FormSection,
  ListSection,
  SheetHeader,
  Text,
} from "@/shared/ui";

import { refreshApiKeys } from "../api/security-queries";
import { copyText } from "../lib/copy-text";
import { apiKeyRefusal } from "../lib/refusal-text";
import { withFreshSession } from "../model/fresh-session";
import { FreshSessionPrompt } from "./fresh-session-prompt";

const NAME_MAX_LENGTH = 32;

const styles = StyleSheet.create({ key: { padding: 16 } });

const EXPIRY_LABELS = {
  "1y": m.settings_api_keys_expiry_1y,
  "30d": m.settings_api_keys_expiry_30d,
  "90d": m.settings_api_keys_expiry_90d,
  never: m.settings_api_keys_expiry_never,
} satisfies Record<ApiKeyExpiryChoice, () => string>;

const CreatedKey = ({ apiKey }: { apiKey: string }) => {
  const router = useRouter();

  return (
    <FormScreen
      footer={
        <>
          <Button
            icon="copy"
            label={m.settings_api_keys_copy()}
            onPress={() => {
              void copyText(apiKey, m.settings_api_keys_copied());
            }}
          />
          <Button
            label={m.settings_api_keys_reveal_done()}
            onPress={() => router.back()}
            variant="ghost"
          />
        </>
      }
    >
      <SheetHeader title={m.settings_api_keys_reveal_title()} />
      <Text tone="muted">{m.settings_api_keys_reveal_description()}</Text>
      <ListSection>
        <View style={styles.key}>
          <Text selectable testID="created-key">
            {apiKey}
          </Text>
        </View>
      </ListSection>
    </FormScreen>
  );
};

export const NewApiKeyPage = () => {
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState(DEFAULT_API_KEY_EXPIRY);
  const trimmed = name.trim();
  const creating = useMutation({
    gcTime: 0,
    mutationFn: () =>
      withFreshSession(() =>
        askAuth((client) =>
          client.apiKey.create({
            expiresIn: expiresInSecondsOf(expiry),
            name: trimmed,
          })
        )
      ),
    onError: (failure) => {
      showToast({ text: apiKeyRefusal(failure), tone: "error" });
    },
    onSuccess: refreshApiKeys,
  });

  if (creating.data) {
    return <CreatedKey apiKey={creating.data.key} />;
  }

  return (
    <>
      <SheetHeader
        submit={{
          isDisabled: trimmed === "" || creating.isPending,
          label: m.settings_api_keys_create_confirm(),
          onPress: () => creating.mutate(),
        }}
        title={m.settings_api_keys_create_title()}
      />
      <Form>
        <FormSection footer={m.mobile_devices_key_form_note()}>
          <FormField
            isDisabled={creating.isPending}
            label={m.settings_api_keys_name_label()}
            maxLength={NAME_MAX_LENGTH}
            onChange={setName}
            placeholder={m.mobile_devices_key_placeholder()}
            value={name}
          />
          <FormPicker
            label={m.settings_api_keys_expiry_label()}
            onChange={setExpiry}
            options={API_KEY_EXPIRY_CHOICES.map((choice) => ({
              label: EXPIRY_LABELS[choice](),
              value: choice,
            }))}
            value={expiry}
          />
        </FormSection>
      </Form>
      <FreshSessionPrompt />
    </>
  );
};
