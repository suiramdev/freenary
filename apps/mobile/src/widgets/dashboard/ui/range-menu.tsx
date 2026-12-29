import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, Menu, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  range: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    marginVertical: -11,
    minHeight: 44,
  },
});

export const RangeMenu = ({
  months,
  onChange,
  ranges,
}: {
  months: number;
  onChange: (months: number) => void;
  ranges: readonly number[];
}) => {
  const colors = useColors();
  const shown = m.widget_range_months_name({ count: months });

  return (
    <Menu
      actions={[...new Set(ranges)]
        .toSorted((a, b) => a - b)
        .map((count) => ({
          isSelected: count === months,
          label: m.widget_range_months_name({ count }),
          onPress: () => onChange(count),
        }))}
      label={`${m.widget_range_label()}, ${shown}`}
    >
      <View style={styles.range}>
        <Text size="callout" tone="tint" weight="medium">
          {shown}
        </Text>
        <Icon color={colors.nativeTint} name="chevrons-up-down" size={14} />
      </View>
    </Menu>
  );
};
