import { ScrollView, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { FilterChip } from "@/shared/ui";
import type { MenuAction } from "@/shared/ui";

const styles = StyleSheet.create({
  bleed: { flexGrow: 0, marginHorizontal: -16 },
  row: { gap: 8, paddingHorizontal: 16 },
});

export const FilterChips = ({ chosen }: { chosen: readonly MenuAction[] }) =>
  chosen.length === 0 ? null : (
    <ScrollView
      contentContainerStyle={styles.row}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
    >
      {chosen.map(({ label, onPress }) => (
        <FilterChip
          key={label}
          onPress={onPress}
          onRemove={onPress}
          removeLabel={m.budget_filter_token_remove({ filter: label })}
          value={label}
        />
      ))}
    </ScrollView>
  );
