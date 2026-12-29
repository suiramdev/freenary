import type { Activity } from "@freenary/app-model/assistant-execution";
import { ThinkingIndicator } from "@freenary/ui/components/thinking-indicator";
import { Match } from "effect";

import { m } from "@/paraglide/messages.js";

import { assistantToolLabel } from "../model/tool-labels";

interface AssistantActivityProps {
  activity: Activity;
  retrying: boolean;
}

const labelOf = (
  activity: NonNullable<Activity>,
  retrying: boolean
): string | undefined =>
  Match.value(activity).pipe(
    Match.discriminatorsExhaustive("kind")({
      drawing: () => m.assistant_activity_drawing(),
      preparing: () => m.assistant_activity_preparing(),
      running: ({ parallel, tool }) =>
        parallel > 1
          ? m.assistant_activity_running_parallel({
              count: parallel - 1,
              tool: assistantToolLabel(tool.type),
            })
          : `${assistantToolLabel(tool.type)}…`,
      thinking: () => (retrying ? m.assistant_activity_retrying() : undefined),
      writing: () => m.assistant_activity_writing(),
    })
  );

export const AssistantActivity = ({
  activity,
  retrying,
}: AssistantActivityProps) => {
  if (!activity) {
    return null;
  }

  const label = labelOf(activity, retrying);

  return (
    <ThinkingIndicator
      aria-live="polite"
      className="px-0 py-0"
      showIcon={false}
      size="compact"
      words={label === undefined ? undefined : [label]}
    />
  );
};
