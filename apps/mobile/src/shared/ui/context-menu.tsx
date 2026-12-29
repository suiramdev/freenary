import { MenuView } from "@expo/ui/community/menu";
import type { MenuComponentRef } from "@expo/ui/community/menu";
import { useRef } from "react";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { useScheme } from "@/shared/theme";

import { useFilledWidth } from "./filled-width";
import { nativeMenuActions, pressMenuAction } from "./menu-actions";
import type { MenuAction } from "./menu-actions";

const PRESSED_OPACITY = 0.6;

const styles = StyleSheet.create({
  anchor: { height: 1, left: 16, position: "absolute", top: "50%", width: 1 },
  dot: { height: 1, width: 1 },
  pressed: { opacity: PRESSED_OPACITY },
});

interface ContextMenuProps {
  actions: readonly MenuAction[];
  children: ReactNode;
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const Trigger = ({
  actions,
  children,
  label,
  onLongPress,
  onPress,
  style,
  testID,
}: ContextMenuProps & { onLongPress?: () => void }) => (
  <Pressable
    accessibilityActions={actions.map((action) => ({
      label: action.label,
      name: action.label,
    }))}
    accessibilityLabel={label}
    accessibilityRole="button"
    onAccessibilityAction={({ nativeEvent }) => {
      actions
        .find((action) => action.label === nativeEvent.actionName)
        ?.onPress();
    }}
    onLongPress={onLongPress}
    onPress={onPress}
    style={({ pressed }) => [style, pressed && styles.pressed]}
    testID={testID}
  >
    {children}
  </Pressable>
);

const AndroidContextMenu = (props: ContextMenuProps) => {
  const { actions } = props;
  const menu = useRef<MenuComponentRef>(null);
  const scheme = useScheme();

  return (
    <View>
      <Trigger {...props} onLongPress={() => menu.current?.show()} />
      <View pointerEvents="none" style={styles.anchor}>
        <MenuView
          actions={nativeMenuActions(actions)}
          colorScheme={scheme}
          onPressAction={({ nativeEvent }) =>
            pressMenuAction(actions, nativeEvent.event)
          }
          ref={menu}
        >
          <View style={styles.dot} />
        </MenuView>
      </View>
    </View>
  );
};

const IosContextMenu = (props: ContextMenuProps) => {
  const { onLayout, width } = useFilledWidth();

  return (
    <View onLayout={onLayout}>
      <MenuView
        actions={nativeMenuActions(props.actions)}
        onPressAction={({ nativeEvent }) =>
          pressMenuAction(props.actions, nativeEvent.event)
        }
        shouldOpenOnLongPress
      >
        <Trigger {...props} style={[{ width }, props.style]} />
      </MenuView>
    </View>
  );
};

export const ContextMenu =
  Platform.OS === "android" ? AndroidContextMenu : IosContextMenu;
