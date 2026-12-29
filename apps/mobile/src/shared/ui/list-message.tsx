import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";

import { Button } from "./button";
import { Icon } from "./icon";
import type { IconName } from "./icon";
import type { HeaderAction } from "./surface";
import { Text } from "./text";

const styles = StyleSheet.create({
  action: { marginTop: 12 },
  centered: { textAlign: "center" },
  message: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 96,
  },
  title: { marginTop: 8, textAlign: "center" },
});

const ICON_SIZE = 30;

export const ListMessage = ({
  action,
  icon,
  text,
  title,
}: {
  action?: HeaderAction & { loading?: boolean };
  icon: IconName;
  text?: string;
  title: string;
}) => {
  const colors = useColors();

  return (
    <View style={styles.message}>
      <Icon color={colors.mutedForeground} name={icon} size={ICON_SIZE} />
      <Text
        accessibilityRole="header"
        size="section"
        style={styles.title}
        weight="semibold"
      >
        {title}
      </Text>
      {text ? (
        <Text style={styles.centered} tone="muted">
          {text}
        </Text>
      ) : null}
      {action ? (
        <Button
          {...action}
          size="compact"
          style={styles.action}
          variant="secondary"
        />
      ) : null}
    </View>
  );
};
