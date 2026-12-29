import { MenuView } from "@expo/ui/community/menu";
import { View } from "react-native";

import { ContextMenuTrigger } from "./context-menu-trigger";
import { useFilledWidth } from "./filled-width";
import { nativeMenuActions, pressMenuAction } from "./menu-actions";
import type { ContextMenuProps } from "./menu-props";

export const ContextMenu = (props: ContextMenuProps) => {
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
        <ContextMenuTrigger {...props} style={[{ width }, props.style]} />
      </MenuView>
    </View>
  );
};
