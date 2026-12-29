import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { changeServer } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { server, serverHost } from "@/shared/api";
import { useColors } from "@/shared/theme";
import {
  BrandAvatar,
  Button,
  Field,
  FormScreen,
  Icon,
  LinkAction,
  ScreenHeading,
  Text,
} from "@/shared/ui";

import { signInFields } from "../lib/fields";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import { AuthError } from "./auth-error";
import { SignInOptions } from "./sign-in-options";

const styles = StyleSheet.create({
  actions: { gap: 6 },
  host: { flex: 1 },
  server: { alignItems: "center", flexDirection: "row", gap: 9, minHeight: 44 },
});

const AVATAR_SIZE = 52;
const SERVER_ICON_SIZE = 18;

export const SignInPage = () => {
  const router = useRouter();
  const colors = useColors();
  const flow = useSignIn();
  const fields = useFields({ email: "", password: "" });

  const handleSubmit = () => {
    fields.submitWith(signInFields(), flow.signIn);
  };

  return (
    <FormScreen hasHeader={false}>
      <View style={styles.server}>
        <Icon
          color={colors.mutedForeground}
          name="server"
          size={SERVER_ICON_SIZE}
        />
        <Text numberOfLines={1} size="callout" style={styles.host}>
          {serverHost(server.url() ?? "")}
        </Text>
        <LinkAction
          label={m.mobile_sign_in_change_server()}
          onPress={changeServer}
        />
      </View>
      <BrandAvatar
        isAnimated
        size={AVATAR_SIZE}
        state={flow.isSubmitting ? "loading" : "idle"}
      />
      <ScreenHeading title={m.auth_welcome_title()} />
      <Field
        {...fields.bind("email")}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label={m.auth_email_label()}
        placeholder={m.auth_email_placeholder()}
      />
      <Field
        {...fields.bind("password")}
        autoComplete="current-password"
        label={m.auth_password_label()}
        onSubmitEditing={handleSubmit}
        returnKeyType="go"
        secure
      />
      <AuthError message={flow.errorMessage} />
      <View style={styles.actions}>
        <Button
          label={m.auth_sign_in_submit()}
          loading={flow.isSubmitting}
          onPress={handleSubmit}
          testID="sign-in-submit"
        />
        {flow.capabilities?.emailDelivery === true ? (
          <Button
            label={m.auth_forgot_password()}
            onPress={() => router.push("/forgot-password")}
            variant="ghost"
          />
        ) : null}
      </View>
      <SignInOptions
        isDisabled={flow.isSubmitting}
        onProvider={flow.handleProvider}
      />
      <Button
        label={m.auth_switch_to_sign_up()}
        onPress={() => router.push("/register")}
        variant="ghost"
      />
    </FormScreen>
  );
};
