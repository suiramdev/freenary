import { m } from "@/paraglide/messages.js";
import { Button, Field, FormScreen, ScreenHeading } from "@/shared/ui";

import { codeFields } from "../lib/fields";
import { useSubmittedEmail } from "../model/pending-credentials";
import { useFields } from "../model/use-fields";
import { useSignIn } from "../model/use-sign-in";
import { AuthError } from "./auth-error";

export const ConfirmEmailPage = () => {
  const flow = useSignIn();
  const email = useSubmittedEmail();
  const fields = useFields({ otp: "" });

  const handleSubmit = () => {
    fields.submitWith(codeFields(flow.capabilities?.otpLength), ({ otp }) =>
      flow.confirmEmail(otp)
    );
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={m.auth_verify_submit()}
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
        text={m.auth_verify_description({ email })}
        title={m.auth_verify_title()}
      />
      <Field
        {...fields.bind("otp")}
        autoComplete="one-time-code"
        autoFocus
        keyboardType="number-pad"
        label={m.auth_code_label()}
      />
      <AuthError message={flow.errorMessage} />
    </FormScreen>
  );
};
