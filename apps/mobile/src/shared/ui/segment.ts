export interface Segment<T extends string> {
  label: string;
  value: T;
}

export interface SegmentedProps<T extends string> {
  label: string;
  onChange: (value: T) => void;
  segments: readonly Segment<T>[];
  value: T;
}
