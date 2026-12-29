import { Host, Switch } from "@expo/ui/jetpack-compose";
import { Pressable, View } from "react-native";

import { useColors, useScheme } from "@/shared/theme";

export interface ToggleProps {
  isDisabled?: boolean;
  isOn: boolean;
  label: string;
  onChange: (isOn: boolean) => void;
}

export const Toggle = ({
  isDisabled = false,
  isOn,
  label,
  onChange,
}: ToggleProps) => {
  const colors = useColors();
  const scheme = useScheme();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => onChange(!isOn)}
    >
      <View
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <Host colorScheme={scheme} matchContents>
          <Switch
            colors={{
              checkedThumbColor: colors.nativeGroup,
              checkedTrackColor: colors.nativeTint,
              uncheckedBorderColor: colors.mutedForeground,
              uncheckedThumbColor: colors.mutedForeground,
              uncheckedTrackColor: "transparent",
            }}
            enabled={!isDisabled}
            value={isOn}
          />
        </Host>
      </View>
    </Pressable>
  );
};
