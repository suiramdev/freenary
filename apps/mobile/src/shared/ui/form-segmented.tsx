import {
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Text,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";

import { useColors, withAlpha } from "@/shared/theme";

import type { SegmentedProps } from "./segment";
import { FONT_FAMILY } from "./text";

const SELECTED_ALPHA = 0.14;
const LABEL = { fontFamily: FONT_FAMILY.medium, fontSize: 13 };

export const FormSegmented = <T extends string>({
  onChange,
  segments,
  value,
}: SegmentedProps<T>) => {
  const colors = useColors();
  const tones = {
    activeBorderColor: colors.nativeSeparator,
    activeContainerColor: withAlpha(colors.nativeTint, SELECTED_ALPHA),
    activeContentColor: colors.foreground,
    inactiveBorderColor: colors.nativeSeparator,
    inactiveContainerColor: "transparent",
    inactiveContentColor: colors.foreground,
  };

  return (
    <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
      {segments.map((segment) => (
        <SegmentedButton
          colors={tones}
          key={segment.value}
          onClick={() => onChange(segment.value)}
          selected={segment.value === value}
        >
          <SegmentedButton.Label>
            <Text maxLines={1} overflow="ellipsis" style={LABEL}>
              {segment.label}
            </Text>
          </SegmentedButton.Label>
        </SegmentedButton>
      ))}
    </SingleChoiceSegmentedButtonRow>
  );
};
