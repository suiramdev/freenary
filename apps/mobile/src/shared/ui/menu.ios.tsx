import { MenuView } from "@expo/ui/community/menu";
import { View } from "react-native";

import { useFilledWidth } from "./filled-width";
import { nativeMenuActions, pressMenuAction } from "./menu-actions";
import type { MenuProps } from "./menu-props";

export const Menu = ({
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
