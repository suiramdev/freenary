import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { m } from "@/paraglide/messages.js";
import { Field } from "@/shared/ui";

import { twoFactorRefusal } from "../lib/refusal-text";
import { FormDialog } from "./form-dialog";

export const PasswordForm = ({
  confirmLabel,
  onClose,
  onConfirmed,
  request,
  text,
  title,
}: {
  confirmLabel: string;
  onClose: () => void;
  onConfirmed: () => void;
  request: (password: string) => Promise<object>;
  text: string;
  title: string;
}) => {
  const [password, setPassword] = useState("");
  const [isTouched, setIsTouched] = useState(false);
  const confirming = useMutation({
    meta: { errorShownInline: true },
    mutationFn: request,
    onSuccess: onConfirmed,
  });

  const missing =
    isTouched && password === ""
      ? m.settings_2fa_error_password_required()
      : undefined;

  const handleConfirm = () => {
    setIsTouched(true);

    if (password !== "") {
      confirming.mutate(password);
    }
  };

  return (
    <FormDialog
      confirmLabel={confirmLabel}
      isBusy={confirming.isPending}
      onClose={onClose}
      onConfirm={handleConfirm}
      text={text}
      title={title}
    >
      <Field
        autoCapitalize="none"
        autoComplete="current-password"
        autoFocus
        error={
          confirming.isError ? twoFactorRefusal(confirming.error) : missing
        }
        label={m.settings_2fa_password_label()}
        onChangeText={(typed) => {
          setPassword(typed);
          confirming.reset();
        }}
        onSubmitEditing={handleConfirm}
        secure
        testID="confirm-password"
        value={password}
      />
    </FormDialog>
  );
};
