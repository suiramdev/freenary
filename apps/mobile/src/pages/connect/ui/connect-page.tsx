import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import {
  BrandAvatar,
  Button,
  CheckRow,
  Field,
  FormScreen,
  ScreenHeading,
} from "@/shared/ui";

import { checkStateOf, SERVER_CHECKS } from "../lib/server-checks";
import type { ServerCheck } from "../lib/server-checks";
import { useServerConnection } from "../model/use-server-connection";
import { ServerProblemBanner } from "./server-problem-banner";

const styles = StyleSheet.create({ checks: { gap: 4 } });

const AVATAR_SIZE = 64;

const checkLabel = (check: ServerCheck): string =>
  ({
    answers: m.mobile_connect_check_answers,
    "sign-in": m.mobile_connect_check_sign_in,
    version: m.mobile_connect_check_version,
  })[check]();

export const ConnectPage = () => {
  const { address, addressError, connection, stop, submit, type, webUrl } =
    useServerConnection();

  const isChecking = connection.kind === "checking";
  const problem = connection.kind === "failed" ? connection.problem : null;
  const running = isChecking ? connection.running : "answers";

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={{
              checking: m.mobile_connect_checking,
              failed: m.auth_retry,
              typing: m.mobile_connect_continue,
            }[connection.kind]()}
            loading={isChecking}
            onPress={submit}
            testID="connect-submit"
          />
          {connection.kind === "typing" ? null : (
            <Button
              label={
                isChecking
                  ? m.mobile_connect_cancel()
                  : m.mobile_connect_change()
              }
              onPress={stop}
              variant="ghost"
            />
          )}
        </>
      }
      hasHeader={false}
    >
      <BrandAvatar
        isAnimated
        size={AVATAR_SIZE}
        state={isChecking ? "loading" : "idle"}
      />
      <ScreenHeading
        text={m.mobile_connect_description()}
        title={m.mobile_connect_title()}
      />
      <Field
        autoCapitalize="none"
        autoComplete="url"
        autoCorrect={false}
        disabled={isChecking}
        error={addressError}
        hint={
          connection.kind === "typing"
            ? m.mobile_connect_address_hint()
            : undefined
        }
        keyboardType="url"
        label={m.mobile_connect_address_label()}
        onChangeText={type}
        onSubmitEditing={submit}
        placeholder="https://freenary.example.com"
        returnKeyType="go"
        testID="server-address"
        value={address}
      />
      {connection.kind === "typing" ? null : (
        <View style={styles.checks}>
          {SERVER_CHECKS.map((check) => (
            <CheckRow
              key={check}
              label={checkLabel(check)}
              state={checkStateOf(check, running, problem)}
            />
          ))}
        </View>
      )}
      {problem === null ? null : (
        <ServerProblemBanner problem={problem} webUrl={webUrl()} />
      )}
    </FormScreen>
  );
};
