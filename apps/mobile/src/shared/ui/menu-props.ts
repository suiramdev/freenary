import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import type { MenuAction, MenuEntry } from "./menu-actions";

export interface MenuProps {
  actions: readonly MenuEntry[];
  children: ReactNode;
  isFullWidth?: boolean;
  label: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface ContextMenuProps {
  actions: readonly MenuAction[];
  children: ReactNode;
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
