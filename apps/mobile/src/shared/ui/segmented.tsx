import { SegmentedControl } from "@expo/ui/community/segmented-control";

import { useScheme } from "@/shared/theme";

export interface Segment<T extends string> {
  label: string;
  value: T;
}

export const Segmented = <T extends string>({
  label,
  onChange,
  segments,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  segments: readonly Segment<T>[];
  value: T;
}) => {
  const scheme = useScheme();

  return (
    <SegmentedControl
      accessibilityLabel={label}
      appearance={scheme}
      onChange={({ nativeEvent }) => {
        const chosen = segments[nativeEvent.selectedSegmentIndex];

        if (chosen) {
          onChange(chosen.value);
        }
      }}
      selectedIndex={segments.findIndex((segment) => segment.value === value)}
      values={segments.map((segment) => segment.label)}
    />
  );
};
