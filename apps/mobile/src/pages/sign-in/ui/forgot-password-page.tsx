import { m } from "@/paraglide/messages.js";
import { Button, Field, FormScreen, ScreenHeading } from "@/shared/ui";

import { emailFields } from "../lib/fields";
import { useSubmittedEmail } from "../model/pending-credentials";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import { AuthError } from "./auth-error";

export const ForgotPasswordPage = () => {
  const flow = useSignIn();
  const fields = useFields({ email: useSubmittedEmail() });

  const handleSubmit = () => {
    fields.submitWith(emailFields(), ({ email }) => flow.sendResetCode(email));
  };

  return (
    <FormScreen
      footer={
        <Button
          label={m.auth_reset_request_submit()}
          loading={flow.isSubmitting}
          onPress={handleSubmit}
        />
      }
    >
      <ScreenHeading
        text={m.auth_reset_request_description()}
        title={m.auth_reset_request_title()}
      />
      <Field
        {...fields.bind("email")}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        autoFocus
        keyboardType="email-address"
        label={m.auth_email_label()}
        onSubmitEditing={handleSubmit}
      />
      <AuthError message={flow.errorMessage} />
    </FormScreen>
  );
};
