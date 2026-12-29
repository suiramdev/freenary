import { useWindowDimensions } from "react-native";

const LARGE_TEXT_SCALE = 1.4;

export const useIsLargeText = (): boolean =>
  useWindowDimensions().fontScale >= LARGE_TEXT_SCALE;
