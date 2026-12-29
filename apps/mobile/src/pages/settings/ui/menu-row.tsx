import type { ComponentProps } from "react";

import { ListRow, Menu } from "@/shared/ui";
import type { MenuEntry } from "@/shared/ui";

export const MenuRow = ({
  actions,
  accessory = "chevrons-up-down",
  ...row
}: Omit<ComponentProps<typeof ListRow>, "children" | "onPress"> & {
  actions: readonly MenuEntry[];
}) => (
  <Menu
    actions={actions}
    isFullWidth
    label={[row.label, row.value, row.detail].filter(Boolean).join(", ")}
  >
    <ListRow {...row} accessory={accessory} />
  </Menu>
);
