import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

const KEYBOARD_GAP = 8;

export const KeyboardSpacer = ({ rest }: { rest: number }) => {
  const { height } = useReanimatedKeyboardAnimation();
  const style = useAnimatedStyle(() => ({
    height: Math.max(rest, KEYBOARD_GAP - height.value),
  }));

  return <Animated.View style={style} />;
};
