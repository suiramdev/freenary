import type { CategoryEntry } from "@freenary/domain/categories";
import type {
  CategoryColor,
  CategoryIconName,
} from "@freenary/domain/taxonomy";
import { ORPCError } from "@orpc/client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import {
  appearanceIn,
  categoryEntryLabel,
  useCategoryLabel,
} from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { Field, RowGroup } from "@/shared/ui";

import { categoryIdOf, parentKeysFor } from "../lib/custom-categories";
import type { CustomCategory } from "../lib/custom-categories";
import { refreshCategories } from "../model/use-category-actions";
import { CategoryAppearanceFields } from "./category-appearance-fields";
import { FormDialog } from "./form-dialog";
import { MenuRow } from "./menu-row";

const NAME_MAX_LENGTH = 40;

interface CategoryDraft {
  color: CategoryColor;
  icon: CategoryIconName;
  label: string;
  parentKey: string | null;
}

const NEW_CATEGORY: CategoryDraft = {
  color: "blue",
  icon: "DotsThreeIcon",
  label: "",
  parentKey: null,
};

const draftOf = (edited: CustomCategory | null): CategoryDraft =>
  edited === null
    ? NEW_CATEGORY
    : {
        color: edited.entry.pickedColor ?? edited.entry.color,
        icon: edited.entry.icon,
        label: categoryEntryLabel(edited.entry),
        parentKey: edited.entry.parentKey,
      };

const saveErrorText = (failure: Error): string =>
  failure instanceof ORPCError && failure.code === "CONFLICT"
    ? m.settings_category_name_taken()
    : m.settings_category_save_error();

export const CategoryForm = ({
  categories,
  edited,
  onClose,
}: {
  categories: readonly CategoryEntry[];
  edited: CustomCategory | null;
  onClose: () => void;
}) => {
  const labelOf = useCategoryLabel();
  const [draft, setDraft] = useState(() => draftOf(edited));
  const [isTouched, setIsTouched] = useState(false);
  const label = draft.label.trim();
  const saving = useMutation({
    meta: { errorShownInline: true },
    mutationFn: async () => {
      const values = { ...draft, label };

      await (edited === null
        ? client.settings.createCustomCategory(values)
        : client.settings.updateCustomCategory({
            ...values,
            id: categoryIdOf(edited.entry),
          }));
    },
    onSuccess: async () => {
      await refreshCategories();
      onClose();
      showToast({
        text:
          edited === null
            ? m.settings_category_create_success()
            : m.settings_category_update_success(),
        tone: "success",
      });
    },
  });

  const change = (values: Partial<CategoryDraft>) => {
    setDraft((current) => ({ ...current, ...values }));
    saving.reset();
  };

  const missing =
    isTouched && label === "" ? m.settings_error_name_required() : undefined;

  const parents = parentKeysFor(categories, edited);

  const handleConfirm = () => {
    setIsTouched(true);

    if (label !== "") {
      saving.mutate();
    }
  };

  return (
    <FormDialog
      confirmLabel={m.settings_save()}
      isBusy={saving.isPending}
      onClose={onClose}
      onConfirm={handleConfirm}
      title={
        edited === null
          ? m.settings_category_new()
          : m.settings_category_edit_title()
      }
    >
      <Field
        error={saving.isError ? saveErrorText(saving.error) : missing}
        label={m.settings_field_name()}
        maxLength={NAME_MAX_LENGTH}
        onChangeText={(typed) => change({ label: typed })}
        placeholder={m.settings_category_name_placeholder()}
        returnKeyType="done"
        testID="category-name"
        value={draft.label}
      />
      {parents.length > 0 ? (
        <RowGroup>
          <MenuRow
            actions={[null, ...parents].map((key) => ({
              isSelected: key === draft.parentKey,
              label:
                key === null ? m.settings_category_parent_none() : labelOf(key),
              onPress: () => change({ parentKey: key }),
            }))}
            label={m.settings_field_parent()}
            value={
              draft.parentKey === null
                ? m.settings_category_parent_none()
                : labelOf(draft.parentKey)
            }
          />
        </RowGroup>
      ) : null}
      <CategoryAppearanceFields
        appearance={draft}
        inherited={
          draft.parentKey === null
            ? null
            : appearanceIn(draft.parentKey, categories)
        }
        onChange={change}
      />
    </FormDialog>
  );
};
