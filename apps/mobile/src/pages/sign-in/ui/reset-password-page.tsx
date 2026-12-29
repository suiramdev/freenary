import { m } from "@/paraglide/messages.js";
import { Button, Field, FormScreen, ScreenHeading } from "@/shared/ui";

import { resetFields } from "../lib/fields";
import { useSubmittedEmail } from "../model/pending-credentials";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import { AuthError } from "./auth-error";

export const ResetPasswordPage = () => {
  const flow = useSignIn();
  const email = useSubmittedEmail();
  const fields = useFields({ otp: "", password: "" });

  const handleSubmit = () => {
    fields.submitWith(
      resetFields(
        flow.capabilities?.otpLength,
        flow.capabilities?.minPasswordLength
      ),
      ({ otp, password }) => flow.resetPassword(otp, password)
    );
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={m.auth_reset_submit()}
            loading={flow.isSubmitting}
            onPress={handleSubmit}
          />
          <Button
            disabled={flow.isSubmitting}
            label={m.auth_code_resend()}
            onPress={flow.handleResend}
            variant="ghost"
          />
        </>
      }
    >
      <ScreenHeading
        text={m.auth_reset_description({ email })}
        title={m.auth_reset_title()}
      />
      <Field
        {...fields.bind("otp")}
        autoComplete="one-time-code"
        autoFocus
        keyboardType="number-pad"
        label={m.auth_code_label()}
      />
      <Field
        {...fields.bind("password")}
        autoComplete="new-password"
        label={m.auth_new_password_label()}
        onSubmitEditing={handleSubmit}
        secure
      />
      <AuthError message={flow.errorMessage} />
    </FormScreen>
  );
};
