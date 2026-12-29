import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  categoryEntryLabel,
  CategoryIcon,
  useCategoryLabel,
} from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { ListRow, ListSection } from "@/shared/ui";

import { customCategoriesOf } from "../lib/custom-categories";
import type { CustomCategory } from "../lib/custom-categories";
import { useCategoryActions } from "../model/use-category-actions";
import { CategoryForm } from "./category-form";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";
import { MenuRow } from "./menu-row";

const ICON_SIZE = 32;

type Editor = CustomCategory | "closed" | "new";

export const CategoriesSection = () => {
  const query = useQuery({
    ...orpc.settings.listCategories.queryOptions(),
    meta: { errorShownInline: true },
  });

  const labelOf = useCategoryLabel();
  const { askToDelete, isBusy, move } = useCategoryActions();
  const [editor, setEditor] = useState<Editor>("closed");

  if (query.data === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.settings_budget_load_error_title()} />
    ) : (
      <LoadingRows label={m.settings_categories_loading()} />
    );
  }

  const { categories } = query.data;

  return (
    <>
      <ListSection
        footer={m.mobile_budget_settings_categories_note()}
        title={m.mobile_budget_settings_categories()}
      >
        {customCategoriesOf(categories).map((custom) => (
          <MenuRow
            accessory="more-horizontal"
            actions={[
              {
                icon: "pencil",
                label: m.mobile_budget_settings_edit(),
                onPress: () => setEditor(custom),
              },
              ...(custom.canMoveUp
                ? [
                    {
                      icon: "arrow-up" as const,
                      label: m.mobile_budget_settings_move_up(),
                      onPress: () => move(custom, "up"),
                    },
                  ]
                : []),
              ...(custom.canMoveDown
                ? [
                    {
                      icon: "arrow-down" as const,
                      label: m.mobile_budget_settings_move_down(),
                      onPress: () => move(custom, "down"),
                    },
                  ]
                : []),
              {
                icon: "trash",
                isDestructive: true,
                label: m.settings_category_delete_confirm(),
                onPress: () => askToDelete(custom),
              },
            ]}
            detail={
              custom.entry.parentKey === null
                ? undefined
                : labelOf(custom.entry.parentKey)
            }
            isBusy={isBusy}
            key={custom.entry.key}
            label={categoryEntryLabel(custom.entry)}
            leading={
              <CategoryIcon category={custom.entry.key} size={ICON_SIZE} />
            }
          />
        ))}
        <ListRow
          label={m.mobile_budget_settings_create()}
          onPress={() => setEditor("new")}
          tone="tint"
        />
      </ListSection>
      {/* oxlint-disable-next-line systomic/no-conditional-overlay -- each opening starts a new form, and the system animates a modal it unmounts */}
      {editor === "closed" ? null : (
        <CategoryForm
          categories={categories}
          edited={editor === "new" ? null : editor}
          onClose={() => setEditor("closed")}
        />
      )}
    </>
  );
};
