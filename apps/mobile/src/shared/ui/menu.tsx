import { MenuView } from "@expo/ui/community/menu";
import type { MenuComponentRef } from "@expo/ui/community/menu";
import { useRef } from "react";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useScheme } from "@/shared/theme";

import { useFilledWidth } from "./filled-width";
import { nativeMenuActions, pressMenuAction } from "./menu-actions";
import type { MenuEntry } from "./menu-actions";

export type { MenuAction, MenuEntry, MenuSection } from "./menu-actions";

const styles = StyleSheet.create({
  anchor: { bottom: 0, height: 1, position: "absolute", right: 0, width: 1 },
});

interface MenuProps {
  actions: readonly MenuEntry[];
  children: ReactNode;
  isFullWidth?: boolean;
  label: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const AndroidMenu = ({
  actions,
  children,
  label,
  style,
  testID,
}: MenuProps) => {
  const menu = useRef<MenuComponentRef>(null);
  const scheme = useScheme();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={() => menu.current?.show()}
      style={style}
      testID={testID}
    >
      {children}
      <View pointerEvents="none" style={styles.anchor}>
        <MenuView
          actions={nativeMenuActions(actions)}
          colorScheme={scheme}
          onPressAction={({ nativeEvent }) =>
            pressMenuAction(actions, nativeEvent.event)
          }
          ref={menu}
        >
          <View style={styles.anchor} />
        </MenuView>
      </View>
    </Pressable>
  );
};

const IosMenu = ({
  actions,
  children,
  isFullWidth = false,
  label,
  style,
  testID,
}: MenuProps) => {
  const { onLayout, width } = useFilledWidth();

  return (
    <View onLayout={isFullWidth ? onLayout : undefined} style={style}>
      <MenuView
        actions={nativeMenuActions(actions)}
        onPressAction={({ nativeEvent }) =>
          pressMenuAction(actions, nativeEvent.event)
        }
        testID={testID}
      >
        <View
          accessibilityLabel={label}
          accessibilityRole="button"
          accessible
          style={isFullWidth && { width }}
        >
          {children}
        </View>
      </MenuView>
    </View>
  );
};

export const Menu = Platform.OS === "android" ? AndroidMenu : IosMenu;
