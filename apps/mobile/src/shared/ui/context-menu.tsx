import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ContextMenuTrigger } from "./context-menu-trigger";
import { MenuPopup } from "./menu-popup";
import type { ContextMenuProps } from "./menu-props";

const styles = StyleSheet.create({
  anchor: { height: 1, left: 16, position: "absolute", top: "50%", width: 1 },
});

export const ContextMenu = (props: ContextMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View>
      <ContextMenuTrigger {...props} onLongPress={() => setIsOpen(true)} />
      <View pointerEvents="none" style={styles.anchor}>
        <MenuPopup
          actions={props.actions}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      </View>
    </View>
  );
};
