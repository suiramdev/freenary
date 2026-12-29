import { Pressable, ScrollView, StyleSheet } from "react-native";

import { accountName } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { HERO, HERO_GLASS, ON_HERO } from "@/shared/theme";
import { Text } from "@/shared/ui";

const TOUCH = { bottom: 4, top: 4 } as const;
const [, SELECTED_INK] = HERO.neutral;

const styles = StyleSheet.create({
  chip: {
    borderRadius: 22,
    justifyContent: "center",
    maxWidth: 260,
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  chips: { gap: 8, paddingHorizontal: 16 },
  strip: { marginHorizontal: -16, marginTop: 12, paddingVertical: 4 },
});

const Chip = ({
  isSelected,
  label,
  onPress,
}: {
  isSelected: boolean;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="tab"
    accessibilityState={{ selected: isSelected }}
    hitSlop={TOUCH}
    onPress={onPress}
    style={[
      styles.chip,
      { backgroundColor: isSelected ? ON_HERO : HERO_GLASS },
    ]}
  >
    <Text
      numberOfLines={1}
      size="small"
      style={{ color: isSelected ? SELECTED_INK : ON_HERO }}
      weight="medium"
    >
      {label}
    </Text>
  </Pressable>
);

export const AccountChips = ({
  accounts,
  onSelect,
  selectedId,
}: {
  accounts: readonly PortfolioAccount[];
  onSelect: (accountId: string | null) => void;
  selectedId: string | null;
}) => (
  <ScrollView
    accessibilityLabel={m.home_hero_label()}
    accessibilityRole="tablist"
    contentContainerStyle={styles.chips}
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.strip}
  >
    <Chip
      isSelected={selectedId === null}
      label={m.home_hero_all()}
      onPress={() => onSelect(null)}
    />
    {accounts.map((account) => (
      <Chip
        isSelected={account.id === selectedId}
        key={account.id}
        label={accountName(account)}
        onPress={() => onSelect(account.id)}
      />
    ))}
  </ScrollView>
);
