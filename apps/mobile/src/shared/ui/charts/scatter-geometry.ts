import { linearScale } from "./scale";
import type { Scale } from "./scale";

export interface ScatterDot {
  readonly color: string;
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface PlacedDot extends ScatterDot {
  readonly cx: number;
  readonly cy: number;
  readonly text: { readonly isBefore: boolean; readonly label: string } | null;
}

interface Box {
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
}

const MOST_STEPS = 3;
const CHAR_WIDTH = 7;
const TEXT_HEIGHT = 13;
const LONGEST_LABEL = 16;
const RIGHT_ROOM = 24;

export const DOT_RADIUS = 6;
export const TEXT_GAP = 10;

export const powerOfTen = (value: number): number =>
  Math.log10(Math.max(value, 1));

export const decadeTicks = (values: readonly number[]): number[] => {
  const powers = values.map(powerOfTen);
  const low = Math.floor(Math.min(...powers));
  const high = Math.max(Math.ceil(Math.max(...powers)), low + 1);
  const step = Math.ceil((high - low) / MOST_STEPS);
  const count = Math.ceil((high - low) / step);

  return Array.from({ length: count + 1 }, (_, index) => low + index * step);
};

export const frequencyScale = (
  xs: readonly number[],
  left: number,
  right: number
): Scale =>
  linearScale(
    { max: Math.max(...xs, Math.min(...xs) * 2), min: 0 },
    left,
    right - RIGHT_ROOM
  );

const overlaps = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  one.right > other.left &&
  one.top < other.bottom &&
  one.bottom > other.top;

const shortened = (label: string): string =>
  label.length > LONGEST_LABEL
    ? `${label.slice(0, LONGEST_LABEL - 1).trimEnd()}…`
    : label;

const dotBox = ({ cx, cy }: { cx: number; cy: number }): Box => ({
  bottom: cy + DOT_RADIUS,
  left: cx - DOT_RADIUS,
  right: cx + DOT_RADIUS,
  top: cy - DOT_RADIUS,
});

const textBox = (
  { cx, cy }: { cx: number; cy: number },
  label: string,
  isBefore: boolean
): Box => {
  const width = label.length * CHAR_WIDTH;
  const left = isBefore ? cx - TEXT_GAP - width : cx + TEXT_GAP;

  return {
    bottom: cy + TEXT_HEIGHT / 2,
    left,
    right: left + width,
    top: cy - TEXT_HEIGHT / 2,
  };
};

export const placeDots = (
  dots: readonly ScatterDot[],
  {
    left,
    right,
    toX,
    toY,
  }: { left: number; right: number; toX: Scale; toY: Scale }
): PlacedDot[] => {
  const spots = dots.map((dot) => ({
    ...dot,
    cx: toX(dot.x),
    cy: toY(powerOfTen(dot.y)),
  }));

  const taken: Box[] = spots.map(dotBox);

  return spots.map((spot) => {
    const label = shortened(spot.label);
    const isBefore = [false, true].find((candidate) => {
      const box = textBox(spot, label, candidate);

      return (
        box.left >= left &&
        box.right <= right &&
        taken.every((other) => !overlaps(box, other))
      );
    });

    if (isBefore === undefined) {
      return { ...spot, text: null };
    }

    taken.push(textBox(spot, label, isBefore));

    return { ...spot, text: { isBefore, label } };
  });
};
