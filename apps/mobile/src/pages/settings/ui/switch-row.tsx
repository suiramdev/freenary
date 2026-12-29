import { ListRow, Toggle } from "@/shared/ui";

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
}) => (
  <ListRow detail={detail} label={label}>
    <Toggle
      isDisabled={isDisabled}
      isOn={isOn}
      label={label}
      onChange={onChange}
    />
  </ListRow>
);
