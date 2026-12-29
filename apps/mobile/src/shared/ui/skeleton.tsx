import { useEffect } from "react";
import type { DimensionValue, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { HERO_GLASS, useColors } from "@/shared/theme";

const PULSE_MS = 900;
const FAINT = 0.45;

export const Skeleton = ({
  height,
  onHero = false,
  radius = 8,
  style,
  width = "100%",
}: {
  height: number;
  onHero?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  width?: DimensionValue;
}) => {
  const colors = useColors();
  const isStill = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!isStill) {
      opacity.value = withRepeat(
        withTiming(FAINT, { duration: PULSE_MS }),
        -1,
        true
      );
    }
  }, [isStill, opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          backgroundColor: onHero ? HERO_GLASS : colors.nativeFill,
          borderRadius: radius,
          height,
          width,
        },
        pulse,
        style,
      ]}
    />
  );
};
