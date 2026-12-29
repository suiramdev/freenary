import { useState } from "react";
import { useWindowDimensions } from "react-native";
import type { LayoutChangeEvent } from "react-native";

const SCREEN_GUTTERS = 32;

export const useFilledWidth = () => {
  const { width: windowWidth } = useWindowDimensions();
  const [measured, setMeasured] = useState<number | null>(null);

  return {
    onLayout: ({ nativeEvent }: LayoutChangeEvent) =>
      setMeasured(nativeEvent.layout.width),
    width: measured ?? windowWidth - SCREEN_GUTTERS,
  };
};
