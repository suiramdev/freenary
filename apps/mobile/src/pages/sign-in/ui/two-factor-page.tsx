import { useState } from "react";
import { StyleSheet, Switch, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Button, Field, FormScreen, ScreenHeading, Text } from "@/shared/ui";

import { recoveryFields, totpFields } from "../lib/fields";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import type { SecondFactor } from "../model/use-sign-in";
import { AuthError } from "./auth-error";

const styles = StyleSheet.create({
  label: { flex: 1 },
  trust: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 44 },
});

export const TwoFactorPage = () => {
  const colors = useColors();
  const flow = useSignIn();
  const [factor, setFactor] = useState<SecondFactor>("app");
  const [isDeviceTrusted, setIsDeviceTrusted] = useState(false);
  const fields = useFields({ code: "" });
  const isApp = factor === "app";
  const trustedDays = flow.capabilities?.trustedDeviceDays;

  const handleSubmit = () => {
    fields.submitWith(isApp ? totpFields() : recoveryFields(), ({ code }) =>
      flow.verify(factor, code, isDeviceTrusted)
    );
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={m.auth_code_submit()}
            loading={flow.isSubmitting}
            onPress={handleSubmit}
            testID="verify-submit"
          />
          <Button
            label={
              isApp
                ? m.auth_two_factor_use_recovery()
                : m.auth_two_factor_use_app()
            }
            onPress={() => {
              setFactor(isApp ? "recovery" : "app");
              fields.bind("code").onChangeText("");
              flow.clearError();
            }}
            variant="ghost"
          />
        </>
      }
    >
      <ScreenHeading
        text={
          isApp
            ? m.auth_two_factor_description()
            : m.auth_two_factor_recovery_description()
        }
        title={m.auth_two_factor_title()}
      />
      <Field
        {...fields.bind("code")}
        autoCapitalize="none"
        autoComplete={isApp ? "one-time-code" : "off"}
        autoCorrect={false}
        autoFocus
        key={factor}
        keyboardType={isApp ? "number-pad" : "default"}
        label={
          isApp
            ? m.auth_two_factor_code_label()
            : m.auth_two_factor_recovery_label()
        }
        onSubmitEditing={handleSubmit}
        placeholder={
          isApp ? undefined : m.auth_two_factor_recovery_placeholder()
        }
      />
      {trustedDays === undefined ? null : (
        <View style={styles.trust}>
          <Text style={styles.label}>
            {m.auth_two_factor_trust_device({ count: trustedDays })}
          </Text>
          <Switch
            accessibilityLabel={m.auth_two_factor_trust_device({
              count: trustedDays,
            })}
            onValueChange={setIsDeviceTrusted}
            trackColor={{ true: colors.nativeTint }}
            value={isDeviceTrusted}
          />
        </View>
      )}
      <AuthError message={flow.errorMessage} />
    </FormScreen>
  );
};
