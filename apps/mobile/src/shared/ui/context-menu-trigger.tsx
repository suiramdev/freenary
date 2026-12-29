import { Pressable, StyleSheet } from "react-native";

import type { ContextMenuProps } from "./menu-props";

const PRESSED_OPACITY = 0.6;

const styles = StyleSheet.create({
  pressed: { opacity: PRESSED_OPACITY },
});

export const ContextMenuTrigger = ({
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
