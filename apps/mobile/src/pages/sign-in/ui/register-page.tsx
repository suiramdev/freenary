import { m } from "@/paraglide/messages.js";
import { server, serverHost } from "@/shared/api";
import { Button, Field, FormScreen, ScreenHeading } from "@/shared/ui";

import { registerFields } from "../lib/fields";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import { AuthError } from "./auth-error";

export const RegisterPage = () => {
  const flow = useSignIn();
  const fields = useFields({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
  });

  const handleSubmit = () => {
    fields.submitWith(
      registerFields(flow.capabilities?.minPasswordLength),
      ({ email, firstName, lastName, password }) =>
        flow.register({ firstName, lastName }, { email, password })
    );
  };

  return (
    <FormScreen
      footer={
        <Button
          label={m.auth_sign_up_submit()}
          loading={flow.isSubmitting}
          onPress={handleSubmit}
          testID="register-submit"
        />
      }
    >
      <ScreenHeading
        text={m.mobile_sign_in_register_server({
          host: serverHost(server.url() ?? ""),
        })}
        title={m.mobile_sign_in_register_title()}
      />
      <Field
        {...fields.bind("firstName")}
        autoComplete="given-name"
        label={m.auth_first_name_label()}
      />
      <Field
        {...fields.bind("lastName")}
        autoComplete="family-name"
        label={m.auth_last_name_label()}
      />
      <Field
        {...fields.bind("email")}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label={m.auth_email_label()}
      />
      <Field
        {...fields.bind("password")}
        autoComplete="new-password"
        label={m.auth_password_label()}
        onSubmitEditing={handleSubmit}
        returnKeyType="go"
        secure
      />
      <AuthError message={flow.errorMessage} />
    </FormScreen>
  );
};
