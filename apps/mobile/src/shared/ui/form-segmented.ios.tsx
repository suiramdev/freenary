import { FieldGroup } from "@expo/ui";
import { Picker, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  listRowBackground,
  listRowInsets,
  pickerStyle,
  tag,
} from "@expo/ui/swift-ui/modifiers";

import type { SegmentedProps } from "./segment";

const NO_INSETS = { bottom: 0, leading: 0, top: 0, trailing: 0 };

export const FormSegmented = <T extends string>({
  label,
  onChange,
  segments,
  value,
}: SegmentedProps<T>) => (
  <FieldGroup.Section
    modifiers={[listRowBackground("clear"), listRowInsets(NO_INSETS)]}
  >
    <Picker
      label={label}
      modifiers={[pickerStyle("segmented"), accessibilityLabel(label)]}
      onSelectionChange={onChange}
      selection={value}
    >
      {segments.map((segment) => (
        <Text key={segment.value} modifiers={[tag(segment.value)]}>
          {segment.label}
        </Text>
      ))}
    </Picker>
  </FieldGroup.Section>
);
