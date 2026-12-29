import { LinearGradient } from "expo-linear-gradient";
import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HERO, HERO_GLASS, ON_HERO } from "@/shared/theme";

import { Icon } from "./icon";
import type { IconName } from "./icon";
import { Text } from "./text";

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: ON_HERO,
    borderRadius: 10,
    justifyContent: "center",
    minWidth: 20,
    paddingHorizontal: 5,
    position: "absolute",
    right: -4,
    top: -2,
  },
  button: {
    alignItems: "center",
    backgroundColor: HERO_GLASS,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  hero: { paddingBottom: 20, paddingHorizontal: 16 },
  pressed: { opacity: 0.6 },
  title: { flex: 1, paddingHorizontal: 10, textAlign: "center" },
  top: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 44,
  },
  trailing: { flexDirection: "row", gap: 10 },
});

const TOP_GAP = 4;
const DIAGONAL = { end: { x: 1, y: 1 }, start: { x: 0, y: 0 } };

export type HeroTone = keyof typeof HERO;

export const HeroButton = ({
  badge = 0,
  disabled = false,
  icon,
  label,
  onPress,
}: {
  badge?: number;
  disabled?: boolean;
  icon: IconName;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityLabel={label}
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      (pressed || disabled) && styles.pressed,
    ]}
  >
    <Icon color={ON_HERO} name={icon} />
    {badge > 0 ? (
      <View style={styles.badge}>
        <Text
          size="footnote"
          style={{ color: HERO.budget[0] }}
          weight="semibold"
        >
          {badge}
        </Text>
      </View>
    ) : null}
  </Pressable>
);

export const Hero = ({
  children,
  leading,
  title,
  tone,
  trailing,
}: {
  children: ReactNode;
  leading?: ReactNode;
  title?: string;
  tone: HeroTone;
  trailing?: ReactNode;
}) => {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  return (
    <LinearGradient
      colors={HERO[tone]}
      end={DIAGONAL.end}
      start={DIAGONAL.start}
      style={[styles.hero, { paddingTop: insets.top + TOP_GAP }]}
    >
      {isFocused ? <StatusBar style="light" /> : null}
      <View style={styles.top}>
        <View>{leading}</View>
        {title ? (
          <Text
            accessibilityRole="header"
            size="headline"
            style={styles.title}
            tone="onHero"
            weight="semibold"
          >
            {title}
          </Text>
        ) : null}
        <View style={styles.trailing}>{trailing}</View>
      </View>
      {children}
    </LinearGradient>
  );
};
