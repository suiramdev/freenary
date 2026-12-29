import { useRouter } from "expo-router";
import { useState } from "react";
import { z } from "zod";

import { beginSession } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { authClient } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { authErrorMessage } from "../lib/auth-error-message";
import type { AuthRequestError } from "../lib/auth-error-message";
import { attemptAuthRequest, readViewerKind } from "./auth-request";
import { forgetCredentials, pendingCredentials } from "./pending-credentials";
import type { Credentials } from "./pending-credentials";
import { useCapabilities } from "./use-capabilities";

const secondFactorOwed = z.object({ twoFactorRedirect: z.literal(true) });

const SPENT_CHALLENGE_CODES = new Set([
  "INVALID_TWO_FACTOR_COOKIE",
  "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE",
]);

const requestCode = (email: string) =>
  attemptAuthRequest(() =>
    authClient().emailOtp.requestPasswordReset({ email })
  );

export type SecondFactor = "app" | "recovery";

export const useSignIn = () => {
  const router = useRouter();
  const { data: capabilities } = useCapabilities();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const refuse = (error: AuthRequestError) => {
    setErrorMessage(authErrorMessage(error, capabilities));
  };

  const during = async (run: () => Promise<void>) => {
    setIsSubmitting(true);
    setErrorMessage(undefined);
    await run();
    setIsSubmitting(false);
  };

  const finish = async () => {
    if ((await readViewerKind()) === "guest") {
      setErrorMessage(m.mobile_sign_in_session_not_kept());

      return;
    }

    forgetCredentials();
    await beginSession();
  };

  const askToConfirmEmail = async (credentials: Credentials) => {
    const { error } = await requestCode(credentials.email);

    if (error) {
      refuse(error);

      return;
    }

    router.push("/confirm-email");
  };

  const enter = async (credentials: Credentials) => {
    pendingCredentials.set(credentials);

    const { data: signedIn, error } = await attemptAuthRequest(() =>
      authClient().signIn.email(credentials)
    );

    if (error?.code === "EMAIL_NOT_VERIFIED") {
      await askToConfirmEmail(credentials);

      return;
    }

    if (error) {
      refuse(error);

      return;
    }

    if (secondFactorOwed.safeParse(signedIn).success) {
      router.push("/two-factor");

      return;
    }

    await finish();
  };

  return {
    capabilities,
    clearError: () => setErrorMessage(undefined),
    confirmEmail: (otp: string) =>
      during(async () => {
        const credentials = pendingCredentials.get();
        const { error } = await attemptAuthRequest(() =>
          authClient().emailOtp.resetPassword({ ...credentials, otp })
        );

        if (error) {
          refuse(error);

          return;
        }

        await enter(credentials);
      }),
    errorMessage,
    handleProvider: (provider: string) =>
      during(async () => {
        const { error } = await attemptAuthRequest(() =>
          authClient().signIn.social({ callbackURL: "/", provider })
        );

        if (error) {
          refuse(error);

          return;
        }

        if ((await readViewerKind()) === "member") {
          await beginSession();
        }
      }),
    handleResend: () =>
      during(async () => {
        const { error } = await requestCode(pendingCredentials.get().email);

        if (error) {
          refuse(error);

          return;
        }

        showToast({ text: m.auth_code_resent_toast(), tone: "success" });
      }),
    isSubmitting,
    register: (
      name: { firstName: string; lastName: string },
      credentials: Credentials
    ) =>
      during(async () => {
        const { data: signedUp, error } = await attemptAuthRequest(() =>
          authClient().signUp.email({
            ...credentials,
            lastName: name.lastName,
            name: name.firstName,
          })
        );

        if (error) {
          refuse(error);

          return;
        }

        if ((signedUp?.token ?? null) === null) {
          pendingCredentials.set(credentials);
          await askToConfirmEmail(credentials);

          return;
        }

        await finish();
      }),
    resetPassword: (otp: string, password: string) =>
      during(async () => {
        const { email } = pendingCredentials.get();
        const { error } = await attemptAuthRequest(() =>
          authClient().emailOtp.resetPassword({ email, otp, password })
        );

        if (error) {
          refuse(error);

          return;
        }

        showToast({ text: m.auth_reset_success_toast(), tone: "success" });
        router.dismissTo("/sign-in");
      }),
    sendResetCode: (email: string) =>
      during(async () => {
        const { error } = await requestCode(email);

        if (error) {
          refuse(error);

          return;
        }

        pendingCredentials.set({ email, password: "" });
        router.push("/reset-password");
      }),
    signIn: (credentials: Credentials) => during(() => enter(credentials)),
    verify: (factor: SecondFactor, code: string, trustDevice: boolean) =>
      during(async () => {
        const answer = { code, trustDevice };
        const { error } = await attemptAuthRequest(() =>
          factor === "recovery"
            ? authClient().twoFactor.verifyBackupCode(answer)
            : authClient().twoFactor.verifyTotp(answer)
        );

        if (error === null) {
          await finish();

          return;
        }

        refuse(error);

        if (SPENT_CHALLENGE_CODES.has(error.code ?? "")) {
          showToast({
            text: authErrorMessage(error, capabilities),
            tone: "error",
          });

          router.dismissTo("/sign-in");
        }
      }),
  };
};
