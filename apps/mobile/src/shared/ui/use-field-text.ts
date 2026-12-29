import { useNativeState } from "@expo/ui";
import { useEffect, useRef } from "react";
import { scheduleOnRN } from "react-native-worklets";

import { isTyped } from "./typed-values";

export const useFieldText = (
  value: string,
  onChange: (value: string) => void
) => {
  const state = useNativeState(value);
  const typed = useRef([value]);
  const latestOnChange = useRef(onChange);

  useEffect(() => {
    latestOnChange.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const handleText = (text: string) => {
      if (typed.current.at(-1) !== text) {
        typed.current.push(text);
        latestOnChange.current(text);
      }
    };

    const followKeyboard = (text: string) => {
      "worklet";
      scheduleOnRN(handleText, text);
    };

    Object.assign(state, { onChange: followKeyboard });

    return () => {
      Object.assign(state, { onChange: null });
    };
  }, [state]);

  useEffect(() => {
    if (!isTyped(typed.current, value)) {
      typed.current = [value];
      state.set(value);
    }
  }, [state, value]);

  return state;
};
