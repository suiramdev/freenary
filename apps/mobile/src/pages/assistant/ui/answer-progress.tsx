import {
  activityOf,
  toolStatusOf,
} from "@freenary/app-model/assistant-execution";
import type {
  ChatStatus,
  ExecutionTrace,
} from "@freenary/app-model/assistant-execution";
import { durationOf } from "@freenary/app-model/execution-timings";
import type { ExecutionTimings } from "@freenary/app-model/execution-timings";
import { View } from "react-native";

import { m } from "@/paraglide/messages.js";

import { assistantToolLabel } from "../model/tool-labels";
import { ProgressRow } from "./progress-row";

export const thinkingLabel = (isRetry: boolean): string =>
  isRetry ? m.assistant_activity_retrying() : m.assistant_thinking_streaming();

const activityLabel = (
  trace: ExecutionTrace,
  status: ChatStatus,
  isRetry: boolean
): string | null => {
  const kind = activityOf(trace, status)?.kind;

  if (kind === "thinking") {
    return thinkingLabel(isRetry);
  }

  if (kind === "drawing") {
    return m.assistant_activity_drawing();
  }

  return kind === "writing" ? m.assistant_activity_writing() : null;
};

export const AnswerProgress = ({
  isRetry,
  status,
  timings,
  trace,
}: {
  isRetry: boolean;
  status: ChatStatus;
  timings: ExecutionTimings;
  trace: ExecutionTrace;
}) => {
  const activity = activityLabel(trace, status, isRetry);

  return (
    <View accessibilityLiveRegion="polite">
      {trace.steps
        .flatMap(({ tools }) => tools)
        .map((tool) => (
          <ProgressRow
            durationMs={durationOf(timings.get(tool.toolCallId))}
            key={tool.toolCallId}
            label={assistantToolLabel(tool.type)}
            status={toolStatusOf(tool, true)}
          />
        ))}
      {activity === null ? null : (
        <ProgressRow label={activity} status="running" />
      )}
    </View>
  );
};
