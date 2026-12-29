import { Switch } from "react-native";

import type { ToggleProps } from "./toggle";

export const Toggle = ({
  isDisabled = false,
  isOn,
  label,
  onChange,
}: ToggleProps) => (
  <Switch
    accessibilityLabel={label}
    disabled={isDisabled}
    onValueChange={onChange}
    value={isOn}
  />
);
