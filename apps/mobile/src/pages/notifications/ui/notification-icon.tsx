import type { NotificationEntry } from "@freenary/app-model/notification-groups";
import { StyleSheet, View } from "react-native";

import { useColors, withAlpha } from "@/shared/theme";
import { Icon } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

const INCOME_WASH = 0.13;
const CHECK_WASH = 0.16;

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
});

export const NotificationIcon = ({
  type,
}: {
  type: NotificationEntry["type"];
}) => {
  const colors = useColors();
  const look = {
    income_received: {
      color: colors.success,
      name: "arrow-down",
      wash: withAlpha(colors.success, INCOME_WASH),
    },
    payment_made: {
      color: colors.foreground,
      name: "receipt",
      wash: colors.nativeFill,
    },
    transactions_to_check: {
      color: colors.warningInk,
      name: "circle-alert",
      wash: withAlpha(colors.warning, CHECK_WASH),
    },
  } as const satisfies Record<
    NotificationEntry["type"],
    { color: string; name: IconName; wash: string }
  >;

  const { color, name, wash } = look[type];

  return (
    <View style={[styles.circle, { backgroundColor: wash }]}>
      <Icon color={color} name={name} size={20} />
    </View>
  );
};
