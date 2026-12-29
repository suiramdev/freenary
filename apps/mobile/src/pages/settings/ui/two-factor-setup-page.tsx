import { Effect } from "effect";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { showToast } from "@/shared/lib/toast";
import {
  Button,
  Field,
  FormScreen,
  ListRow,
  ListSection,
  SheetHeader,
  Text,
} from "@/shared/ui";

import { copyText } from "../lib/copy-text";
import { twoFactorRefusal } from "../lib/refusal-text";
import { setupKeyOf, spacedKey } from "../lib/setup-key";
import { useTwoFactorSetup } from "../model/use-two-factor-setup";

const CODE_PATTERN = /^\d{6}$/u;
const CODE_LENGTH = 6;

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -8 },
  code: { flexBasis: "45%", flexGrow: 1 },
  codes: { flexDirection: "row", flexWrap: "wrap", gap: 12, padding: 16 },
});

const openAuthenticator = (totpUri: string): void => {
  void Effect.runPromise(
    Effect.tryPromise(() => Linking.openURL(totpUri)).pipe(
      Effect.tapError((cause) =>
        Effect.logDebug("No authenticator app opened", cause)
      ),
      Effect.orElseSucceed(() =>
        showToast({ text: m.mobile_two_factor_no_app(), tone: "error" })
      )
    )
  );
};

const PasswordStep = ({
  onSubmit,
  starting,
  title,
}: {
  onSubmit: (password: string) => void;
  starting: ReturnType<typeof useTwoFactorSetup>["starting"];
  title: string;
}) => {
  const [password, setPassword] = useState("");
  const submit = () => {
    if (password !== "") {
      onSubmit(password);
    }
  };

  return (
    <FormScreen
      footer={
        <Button
          disabled={password === ""}
          label={m.settings_2fa_continue()}
          loading={starting.isPending}
          onPress={submit}
        />
      }
    >
      <SheetHeader title={title} />
      <Text tone="muted">{m.settings_2fa_step_password_description()}</Text>
      <Field
        autoCapitalize="none"
        autoComplete="current-password"
        autoFocus
        error={starting.isError ? twoFactorRefusal(starting.error) : undefined}
        label={m.settings_2fa_password_label()}
        onChangeText={(typed) => {
          setPassword(typed);
          starting.reset();
        }}
        onSubmitEditing={submit}
        secure
        testID="two-factor-password"
        value={password}
      />
    </FormScreen>
  );
};

const CodeStep = ({
  totpUri,
  verifying,
}: {
  totpUri: string;
  verifying: ReturnType<typeof useTwoFactorSetup>["verifying"];
}) => {
  const [code, setCode] = useState("");
  const digits = code.replaceAll(/\s/gu, "");
  const isComplete = CODE_PATTERN.test(digits);
  const key = setupKeyOf(totpUri);

  const handleConfirm = () => {
    if (isComplete) {
      verifying.mutate(digits);
    }
  };

  return (
    <FormScreen>
      <SheetHeader
        submit={{
          isDisabled: !isComplete || verifying.isPending,
          label: m.settings_2fa_confirm(),
          onPress: handleConfirm,
        }}
        title={m.settings_2fa_title()}
      />
      <Text tone="muted">{m.mobile_two_factor_intro()}</Text>
      <View style={styles.bleed}>
        <ListSection
          footer={m.mobile_two_factor_no_qr()}
          title={m.mobile_two_factor_key()}
        >
          <ListRow
            accessory="copy"
            label={spacedKey(key)}
            onPress={() => {
              void copyText(key, m.mobile_settings_copied());
            }}
          />
          <ListRow
            accessory="arrow-up-right"
            label={m.mobile_two_factor_open()}
            onPress={() => openAuthenticator(totpUri)}
            tone="tint"
          />
        </ListSection>
      </View>
      <Field
        autoComplete="one-time-code"
        error={
          verifying.isError ? twoFactorRefusal(verifying.error) : undefined
        }
        keyboardType="number-pad"
        label={m.settings_2fa_code_label()}
        maxLength={CODE_LENGTH + 1}
        onChangeText={(typed) => {
          setCode(typed);
          verifying.reset();
        }}
        testID="two-factor-code"
        value={code}
      />
    </FormScreen>
  );
};

const CodesStep = ({
  codes,
  isReplacement,
}: {
  codes: readonly string[];
  isReplacement: boolean;
}) => {
  const router = useRouter();

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={m.settings_2fa_codes_acknowledge()}
            onPress={() => router.back()}
          />
          <Button
            icon="copy"
            label={m.settings_2fa_codes_copy()}
            onPress={() => {
              void copyText(codes.join("\n"), m.settings_2fa_codes_copied());
            }}
            variant="secondary"
          />
        </>
      }
    >
      <SheetHeader title={m.mobile_two_factor_codes()} />
      <Text tone="muted">{m.settings_2fa_codes_warning()}</Text>
      <View style={styles.bleed}>
        <ListSection
          footer={isReplacement ? m.settings_2fa_codes_replaced() : undefined}
        >
          <View style={styles.codes}>
            {codes.map((code) => (
              <Text key={code} selectable style={styles.code} tabular>
                {code}
              </Text>
            ))}
          </View>
        </ListSection>
      </View>
    </FormScreen>
  );
};

export const TwoFactorSetupPage = () => {
  const params = useLocalSearchParams<{ purpose?: "regenerate" }>();
  const purpose = params.purpose ?? "enable";
  const { setup, starting, verifying } = useTwoFactorSetup(purpose);

  if (setup === undefined) {
    return (
      <PasswordStep
        onSubmit={(password) => starting.mutate(password)}
        starting={starting}
        title={
          purpose === "enable"
            ? m.settings_2fa_title()
            : m.settings_2fa_dialog_title_regenerate()
        }
      />
    );
  }

  return setup.totpUri === null || verifying.isSuccess ? (
    <CodesStep codes={setup.codes} isReplacement={purpose === "regenerate"} />
  ) : (
    <CodeStep totpUri={setup.totpUri} verifying={verifying} />
  );
};
