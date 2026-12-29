import { traceOf } from "@freenary/app-model/assistant-execution";
import {
  durationOf,
  spanOf,
  TURN_TIMING_KEY,
} from "@freenary/app-model/execution-timings";
import { Redirect, useRouter } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RowGroup, SheetHeader, Text } from "@/shared/ui";

import { formatDuration } from "../lib/format-duration";
import { useShownTrace } from "../model/shown-trace";
import { ThoughtStep, ToolStep } from "./trace-step";

const styles = StyleSheet.create({
  content: { gap: 8, paddingBottom: 32, paddingHorizontal: 16, paddingTop: 8 },
  note: { paddingHorizontal: 16 },
});

const ROW_SEPARATOR_INSET = 48;

export const TracePage = () => {
  const router = useRouter();
  const shown = useShownTrace();

  if (shown === null) {
    return <Redirect href="/ask" />;
  }

  const { isLive, message, onRetry, timings } = shown;
  const { steps } = traceOf(message.parts, isLive);
  const turnMs = durationOf(timings.get(TURN_TIMING_KEY));
  const rows = steps.flatMap(({ index, thinking, tools }) => [
    ...(thinking
      ? [
          <ThoughtStep
            durationMs={spanOf(timings, thinking.keys)}
            isThinking={thinking.state === "streaming"}
            key={`thought-${index}`}
            text={thinking.text}
          />,
        ]
      : []),
    ...tools.map((tool) => (
      <ToolStep
        durationMs={durationOf(timings.get(tool.toolCallId))}
        isLive={isLive}
        key={tool.toolCallId}
        onRetry={
          onRetry
            ? () => {
                router.back();
                onRetry();
              }
            : undefined
        }
        tool={tool}
      />
    )),
  ]);

  const count = m.mobile_ask_trace_steps({ count: rows.length });

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <SheetHeader
        title={
          isLive ? m.assistant_trace_title_live() : m.assistant_trace_title()
        }
      />
      <Text size="footnote" style={styles.note} tabular tone="muted">
        {turnMs === undefined ? count : `${count} · ${formatDuration(turnMs)}`}
      </Text>
      <RowGroup separatorInset={ROW_SEPARATOR_INSET}>{rows}</RowGroup>
      <Text size="footnote" style={styles.note} tone="muted">
        {m.mobile_ask_trace_hint()}
      </Text>
    </ScrollView>
  );
};
