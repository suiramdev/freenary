import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { m } from "@/paraglide/messages.js";
import { askAuth, AuthRefused, orpc } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { Field } from "@/shared/ui";

import { refreshSessions } from "../api/security-queries";
import { passwordRefusal } from "../lib/refusal-text";
import { FormDialog } from "./form-dialog";

interface PasswordBounds {
  readonly maxPasswordLength: number;
  readonly minPasswordLength: number;
}

const newPasswordError = (
  password: string,
  bounds: PasswordBounds | undefined
): string | undefined => {
  if (password === "") {
    return m.settings_password_error_new_required();
  }

  if (bounds && password.length < bounds.minPasswordLength) {
    return m.auth_error_password_too_short({ count: bounds.minPasswordLength });
  }

  return bounds && password.length > bounds.maxPasswordLength
    ? m.auth_error_password_too_long({ count: bounds.maxPasswordLength })
    : undefined;
};

export const PasswordChangeForm = ({ onClose }: { onClose: () => void }) => {
  const { data: bounds } = useQuery(orpc.auth.capabilities.queryOptions());
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [isTouched, setIsTouched] = useState(false);
  const changing = useMutation({
    meta: { errorShownInline: true },
    mutationFn: () =>
      askAuth((client) =>
        client.changePassword({
          currentPassword: current,
          newPassword: next,
          revokeOtherSessions: true,
        })
      ),
    onSuccess: async () => {
      onClose();
      showToast({ text: m.settings_password_changed_toast(), tone: "success" });
      await refreshSessions();
    },
  });

  const isAboutCurrent =
    changing.error instanceof AuthRefused &&
    changing.error.code === "INVALID_PASSWORD";

  const refusal = changing.isError
    ? passwordRefusal(changing.error)
    : undefined;

  const currentError =
    current === "" ? m.settings_password_error_current_required() : undefined;

  const nextError = newPasswordError(next, bounds);

  const handleConfirm = () => {
    setIsTouched(true);

    if (currentError === undefined && nextError === undefined) {
      changing.mutate();
    }
  };

  return (
    <FormDialog
      confirmLabel={m.mobile_settings_change()}
      isBusy={changing.isPending}
      onClose={onClose}
      onConfirm={handleConfirm}
      text={m.mobile_settings_password_note()}
      title={m.mobile_settings_password_change()}
    >
      <Field
        autoCapitalize="none"
        autoComplete="current-password"
        autoFocus
        error={
          (isAboutCurrent ? refusal : undefined) ??
          (isTouched ? currentError : undefined)
        }
        label={m.settings_password_current_label()}
        onChangeText={(typed) => {
          setCurrent(typed);
          changing.reset();
        }}
        secure
        testID="current-password"
        value={current}
      />
      <Field
        autoCapitalize="none"
        autoComplete="new-password"
        error={
          (isAboutCurrent ? undefined : refusal) ??
          (isTouched ? nextError : undefined)
        }
        label={m.settings_password_new_label()}
        onChangeText={(typed) => {
          setNext(typed);
          changing.reset();
        }}
        onSubmitEditing={handleConfirm}
        secure
        testID="new-password"
        value={next}
      />
    </FormDialog>
  );
};
