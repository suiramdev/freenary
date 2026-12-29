import {
  DropdownMenu,
  DropdownMenuItem,
  Host,
  RNHostView,
  Spacer,
  Text,
} from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { View } from "react-native";

import { useColors, useScheme } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { isMenuSection } from "./menu-actions";
import type { MenuAction, MenuEntry } from "./menu-actions";
import { FONT_FAMILY } from "./text";

const ACTION = { fontFamily: FONT_FAMILY.regular, fontSize: 16 };
const TITLE = { fontFamily: FONT_FAMILY.medium, fontSize: 13 };
const CORNER_RADIUS = 16;
const ICON_SIZE = 20;

const MenuIcon = ({ color, name }: { color: string; name: IconName }) => (
  <RNHostView matchContents>
    <View>
      <Icon color={color} name={name} size={ICON_SIZE} />
    </View>
  </RNHostView>
);

const ActionItem = ({
  action: { icon, isDestructive = false, isSelected = false, label, onPress },
  onClose,
}: {
  action: MenuAction;
  onClose: () => void;
}) => {
  const colors = useColors();
  const chosen = isSelected ? colors.nativeTint : colors.foreground;
  const color = isDestructive ? colors.destructive : chosen;

  return (
    <DropdownMenuItem
      elementColors={{ textColor: color }}
      onClick={() => {
        onClose();
        onPress();
      }}
    >
      <DropdownMenuItem.Text>
        <Text style={ACTION}>{label}</Text>
      </DropdownMenuItem.Text>
      {icon ? (
        <DropdownMenuItem.LeadingIcon>
          <MenuIcon color={color} name={icon} />
        </DropdownMenuItem.LeadingIcon>
      ) : null}
      {isSelected ? (
        <DropdownMenuItem.TrailingIcon>
          <MenuIcon color={color} name="check" />
        </DropdownMenuItem.TrailingIcon>
      ) : null}
    </DropdownMenuItem>
  );
};

const SectionTitle = ({ title }: { title: string }) => (
  <DropdownMenuItem
    elementColors={{ disabledTextColor: useColors().mutedForeground }}
    enabled={false}
  >
    <DropdownMenuItem.Text>
      <Text style={TITLE}>{title}</Text>
    </DropdownMenuItem.Text>
  </DropdownMenuItem>
);

const itemsOf = (
  entries: readonly MenuEntry[],
  onClose: () => void
): ReactNode[] =>
  entries.flatMap((entry) =>
    isMenuSection(entry)
      ? [
          <SectionTitle key={`section-${entry.title}`} title={entry.title} />,
          ...entry.actions.map((action) => (
            <ActionItem
              action={action}
              key={`${entry.title}-${action.label}`}
              onClose={onClose}
            />
          )),
        ]
      : [<ActionItem action={entry} key={entry.label} onClose={onClose} />]
  );

export const MenuPopup = ({
  actions,
  isOpen,
  onClose,
}: {
  actions: readonly MenuEntry[];
  isOpen: boolean;
  onClose: () => void;
}) => (
  <Host colorScheme={useScheme()} matchContents>
    <DropdownMenu
      color={useColors().nativeAlert}
      cornerRadius={CORNER_RADIUS}
      expanded={isOpen}
      onDismissRequest={onClose}
    >
      <DropdownMenu.Trigger>
        <Spacer modifiers={[size(1, 1)]} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Items>{itemsOf(actions, onClose)}</DropdownMenu.Items>
    </DropdownMenu>
  </Host>
);
