import { StyleSheet, View } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Button } from "./button";
import { Icon } from "./icon";
import type { IconName } from "./icon";
import type { HeaderAction } from "./surface";
import { Text } from "./text";

const styles = StyleSheet.create({
  action: {
    alignSelf: "flex-start",
    borderRadius: 10,
    marginTop: 7,
    paddingHorizontal: 14,
  },
  banner: {
    borderRadius: RADIUS.group,
    flexDirection: "row",
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  content: { flex: 1, gap: 3 },
});

export const Banner = ({
  action,
  icon = "circle-alert",
  text,
  title,
  tone = "neutral",
}: {
  action?: HeaderAction & { loading?: boolean };
  icon?: IconName;
  text?: string;
  title: string;
  tone?: "error" | "neutral" | "warning";
}) => {
  const colors = useColors();
  const iconColor = {
    error: colors.destructive,
    neutral: colors.foreground,
    warning: colors.warningInk,
  }[tone];

  return (
    <View
      accessibilityRole={tone === "error" ? "alert" : undefined}
      style={[styles.banner, { backgroundColor: colors.nativeGroup }]}
    >
      <Icon color={iconColor} name={icon} size={20} />
      <View style={styles.content}>
        <Text weight="semibold">{title}</Text>
        {text ? (
          <Text size="small" tone="muted">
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
    </View>
  );
};
