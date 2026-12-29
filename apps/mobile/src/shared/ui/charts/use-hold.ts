import { selectionAsync } from "expo-haptics";
import { useRef, useState } from "react";
import { usePanGesture } from "react-native-gesture-handler";

const HOLD_MS = 160;

export interface Touch {
  readonly x: number;
  readonly y: number;
}

export const useHold = (indexAt: (touch: Touch) => number | null) => {
  const [held, setHeld] = useState<number | null>(null);
  const last = useRef<number | null>(null);

  const hold = (index: number | null) => {
    if (index !== last.current) {
      last.current = index;
      setHeld(index);

      if (index !== null) {
        void selectionAsync();
      }
    }
  };

  const handleTouch = ({ x, y }: Touch) => hold(indexAt({ x, y }));

  const gesture = usePanGesture({
    activateAfterLongPress: HOLD_MS,
    onActivate: handleTouch,
    onFinalize: () => hold(null),
    onUpdate: handleTouch,
    runOnJS: true,
  });

  return { gesture, held };
};
