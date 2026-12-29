import { Host } from "@expo/ui/jetpack-compose";

import { useScheme } from "@/shared/theme";

import { FormSegmented } from "./form-segmented";
import type { SegmentedProps } from "./segment";

const HEIGHT_OF_CONTENT = { vertical: true };

export const Segmented = <T extends string>(props: SegmentedProps<T>) => (
  <Host colorScheme={useScheme()} matchContents={HEIGHT_OF_CONTENT}>
    <FormSegmented {...props} />
  </Host>
);
