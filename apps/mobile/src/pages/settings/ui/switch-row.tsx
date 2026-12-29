import { Switch } from "react-native";

import { useColors } from "@/shared/theme";
import { ListRow } from "@/shared/ui";

export const SwitchRow = ({
  detail,
  isDisabled,
  isOn,
  label,
  onChange,
}: {
  detail: string;
  isDisabled: boolean;
  isOn: boolean;
  label: string;
  onChange: (isOn: boolean) => void;
}) => {
  const colors = useColors();

  return (
    <ListRow detail={detail} label={label}>
      <Switch
        accessibilityHint={detail}
        accessibilityLabel={label}
        disabled={isDisabled}
        onValueChange={onChange}
        trackColor={{ true: colors.nativeTint }}
        value={isOn}
      />
    </ListRow>
  );
};
