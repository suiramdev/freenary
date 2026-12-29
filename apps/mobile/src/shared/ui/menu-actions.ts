import type { MenuAction as NativeMenuAction } from "@expo/ui/community/menu";

import type { IconName } from "./icon";

export interface MenuAction {
  icon?: IconName;
  isDestructive?: boolean;
  isSelected?: boolean;
  label: string;
  onPress: () => void;
}

export interface MenuSection {
  actions: readonly MenuAction[];
  title: string;
}

export type MenuEntry = MenuAction | MenuSection;

export const isMenuSection = (entry: MenuEntry): entry is MenuSection =>
  "actions" in entry;

const SYMBOLS = {
  "arrow-down": "arrow.down",
  "arrow-left-right": "arrow.left.arrow.right",
  "arrow-up": "arrow.up",
  "arrow-up-right": "arrow.up.right",
  check: "checkmark",
  copy: "doc.on.doc",
  download: "square.and.arrow.down",
  eye: "eye",
  "eye-off": "eye.slash",
  filter: "line.3.horizontal.decrease",
  history: "clock.arrow.circlepath",
  house: "house",
  info: "info.circle",
  landmark: "building.columns",
  "log-out": "rectangle.portrait.and.arrow.right",
  messages: "bubble.left.and.bubble.right",
  pencil: "pencil",
  plus: "plus",
  receipt: "list.bullet.rectangle.portrait",
  search: "magnifyingglass",
  settings: "gearshape",
  sparkles: "sparkles",
  "square-pen": "square.and.pencil",
  sync: "arrow.triangle.2.circlepath",
  tag: "tag",
  target: "target",
  trash: "trash",
  undo: "arrow.uturn.backward",
  x: "xmark",
} as const satisfies Partial<Record<IconName, NativeMenuAction["image"]>>;

const isDrawn = (icon: IconName): icon is keyof typeof SYMBOLS =>
  Object.hasOwn(SYMBOLS, icon);

const nativeAction = (
  { icon, isDestructive, isSelected, label }: MenuAction,
  id: string
): NativeMenuAction => ({
  attributes: { destructive: isDestructive },
  id,
  image: icon && isDrawn(icon) ? SYMBOLS[icon] : undefined,
  state: isSelected ? "on" : undefined,
  title: label,
});

const flatActions = (entries: readonly MenuEntry[]): MenuAction[] =>
  entries.flatMap((entry) => (isMenuSection(entry) ? entry.actions : [entry]));

export const nativeMenuActions = (
  entries: readonly MenuEntry[]
): NativeMenuAction[] => {
  const ids = new Map(
    flatActions(entries).map((action, index) => [action, String(index)])
  );

  const toNative = (action: MenuAction): NativeMenuAction =>
    nativeAction(action, ids.get(action) ?? action.label);

  return entries.map((entry) =>
    isMenuSection(entry)
      ? {
          displayInline: true,
          id: entry.title,
          subactions: entry.actions.map(toNative),
          title: entry.title,
        }
      : toNative(entry)
  );
};

export const pressMenuAction = (
  entries: readonly MenuEntry[],
  id: string
): void => {
  flatActions(entries)[Number(id)]?.onPress();
};
