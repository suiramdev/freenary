import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { HERO_GLASS_STRONG, RADIUS } from "@/shared/theme";
import { Text } from "@/shared/ui";

const styles = StyleSheet.create({
  action: {
    borderRadius: RADIUS.control,
    justifyContent: "center",
    marginLeft: "auto",
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  footer: {
    alignItems: "center",
    columnGap: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
    rowGap: 8,
  },
  note: { flexBasis: 160, flexGrow: 1, flexShrink: 1, opacity: 0.9 },
  pressed: { opacity: 0.6 },
  slide: { paddingHorizontal: 4, paddingTop: 18 },
});

export const HeroSlide = ({
  action: { isBusy = false, label: actionLabel, onPress: handlePress },
  children,
  label,
  note,
}: {
  action: { isBusy?: boolean; label: string; onPress: () => void };
  children: ReactNode;
  label: string;
  note?: string;
}) => (
  <View style={styles.slide}>
    <Text size="callout" tone="onHero">
      {label}
    </Text>
    {children}
    <View style={styles.footer}>
      {note ? (
        <Text size="small" style={styles.note} tabular tone="onHero">
          {note}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isBusy }}
        disabled={isBusy}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.action,
          { backgroundColor: HERO_GLASS_STRONG },
          (pressed || isBusy) && styles.pressed,
        ]}
      >
        <Text size="callout" tone="onHero" weight="medium">
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  </View>
);
