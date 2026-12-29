import type { RecurrenceConfidence } from "@freenary/app-model/recurring";
import { Badge } from "@freenary/ui/components/badge";

import { confidenceLabel, confidenceVariant } from "../model/recurrence-labels";

export const ConfidenceBadge = ({
  className,
  confidence,
}: {
  className?: string;
  confidence: RecurrenceConfidence;
}) => (
  <Badge className={className} {...confidenceVariant(confidence)}>
    {confidenceLabel(confidence)}
  </Badge>
);
