import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, Menu } from "@/shared/ui";

import { useRecurringFilter } from "../model/use-recurring-filter";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
});

const FilterMenu = () => {
  const { actions, isActive } = useRecurringFilter();
  const colors = useColors();

  return (
    <Menu
      actions={actions}
      label={
        isActive
          ? m.mobile_recurring_filter_active()
          : m.mobile_recurring_filter()
      }
    >
      <View style={styles.button}>
        <Icon
          color={isActive ? colors.nativeTint : colors.foreground}
          name="filter"
        />
      </View>
    </Menu>
  );
};

export const renderFilterMenu = () => <FilterMenu />;
