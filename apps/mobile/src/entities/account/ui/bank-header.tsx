import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";
import { Icon, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 7, width: 7 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  name: { flex: 1 },
  status: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 6,
  },
});

export const BankHeader = ({
  name,
  needsAttention = false,
  status,
}: {
  name: string;
  needsAttention?: boolean;
  status?: string;
}) => {
  const colors = useColors();

  return (
    <View accessible accessibilityRole="header" style={styles.header}>
      <Icon color={colors.mutedForeground} filled name="landmark" size={17} />
      <Text size="callout" style={styles.name} weight="semibold">
        {name}
      </Text>
      {status ? (
        <View style={styles.status}>
          {needsAttention ? (
            <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          ) : null}
          <Text size="footnote" tone={needsAttention ? "default" : "muted"}>
            {status}
          </Text>
        </View>
      ) : null}
    </View>
  );
};
