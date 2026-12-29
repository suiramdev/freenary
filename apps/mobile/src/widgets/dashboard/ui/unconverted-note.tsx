import { Text } from "@/shared/ui";

import { unconvertedSentences } from "../lib/unconverted";
import type { UnconvertedSubject } from "../lib/unconverted";

const NO_COUNTS = {};

const TOP_GAP = { marginTop: 10 } as const;

export const UnconvertedNote = ({
  counts = NO_COUNTS,
  currencies,
}: {
  counts?: Partial<Record<UnconvertedSubject, number>>;
  currencies?: readonly string[];
}) => {
  const sentences = unconvertedSentences(counts, currencies);

  return sentences.length === 0 ? null : (
    <Text size="footnote" style={TOP_GAP} tone="muted">
      {sentences.join(" ")}
    </Text>
  );
};
