export interface AxisLabel {
  readonly center: number;
  readonly label: string;
}

export interface PlacedLabel {
  readonly align: "center" | "left" | "right";
  readonly label: string;
  readonly left: number;
  readonly width: number;
}

const CHAR_WIDTH = 7;
const LABEL_GAP = 6;

const place = (
  { center, label }: AxisLabel,
  start: number,
  end: number
): PlacedLabel => {
  const width = label.length * CHAR_WIDTH + LABEL_GAP;
  const left = center - width / 2;

  if (left < start) {
    return { align: "left", label, left: start, width };
  }

  return left + width > end
    ? { align: "right", label, left: end - width, width }
    : { align: "center", label, left, width };
};

export const placeLabels = (
  labels: readonly AxisLabel[],
  start: number,
  end: number
): PlacedLabel[] => {
  const kept: PlacedLabel[] = [];
  let free = Number.POSITIVE_INFINITY;

  for (const label of labels.toReversed()) {
    const placed = place(label, start, end);

    if (label.label !== "" && placed.left + placed.width <= free) {
      kept.unshift(placed);
      free = placed.left;
    }
  }

  return kept;
};
