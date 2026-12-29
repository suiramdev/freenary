import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { MenuPopup } from "./menu-popup";
import type { MenuProps } from "./menu-props";

const styles = StyleSheet.create({
  anchor: { bottom: 0, height: 1, position: "absolute", right: 0, width: 1 },
});

export const Menu = ({
  actions,
  children,
  label,
  style,
  testID,
}: MenuProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={() => setIsOpen(true)}
      style={style}
      testID={testID}
    >
      {children}
      <View pointerEvents="none" style={styles.anchor}>
        <MenuPopup
          actions={actions}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      </View>
    </Pressable>
  );
};
