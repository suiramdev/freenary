import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { refreshAccount } from "@/entities/session";
import type { SessionAccount } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { askAuth } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { Field } from "@/shared/ui";

import { nameRefusal } from "../lib/refusal-text";
import { FormDialog } from "./form-dialog";

const NAME_MAX_LENGTH = 100;

export type NamePart = "firstName" | "lastName";

const TEXTS = {
  firstName: {
    complete: "given-name",
    label: m.settings_profile_first_name_label,
    required: m.settings_profile_error_first_name_required,
    title: m.mobile_settings_first_name_change,
  },
  lastName: {
    complete: "family-name",
    label: m.settings_profile_last_name_label,
    required: m.settings_profile_error_last_name_required,
    title: m.mobile_settings_last_name_change,
  },
} as const;

export const NameForm = ({
  account,
  onClose,
  part,
}: {
  account: SessionAccount;
  onClose: () => void;
  part: NamePart;
}) => {
  const [name, setName] = useState(account[part]);
  const texts = TEXTS[part];
  const trimmed = name.trim();
  const saving = useMutation({
    meta: { errorShownInline: true },
    mutationFn: () =>
      askAuth((client) =>
        client.updateUser(
          part === "firstName" ? { name: trimmed } : { lastName: trimmed }
        )
      ),
    onSuccess: async () => {
      await refreshAccount();
      onClose();
      showToast({ text: m.settings_profile_saved_toast(), tone: "success" });
    },
  });

  const missing = trimmed === "" ? texts.required() : undefined;

  const handleConfirm = () => {
    if (trimmed !== "") {
      saving.mutate();
    }
  };

  return (
    <FormDialog
      confirmLabel={m.settings_save()}
      isBusy={saving.isPending}
      onClose={onClose}
      onConfirm={handleConfirm}
      title={texts.title()}
    >
      <Field
        autoComplete={texts.complete}
        autoFocus
        error={saving.isError ? nameRefusal(saving.error) : missing}
        label={texts.label()}
        maxLength={NAME_MAX_LENGTH}
        onChangeText={setName}
        onSubmitEditing={handleConfirm}
        returnKeyType="done"
        value={name}
      />
    </FormDialog>
  );
};
