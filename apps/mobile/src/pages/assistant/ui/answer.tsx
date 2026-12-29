import type { AnswerSegment } from "@freenary/app-model/answer-segments";
import { traceOf } from "@freenary/app-model/assistant-execution";
import type { ChatStatus } from "@freenary/app-model/assistant-execution";
import { savedDashboardsOf } from "@freenary/app-model/saved-dashboards";
import type { UIMessage } from "ai";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { BrandAvatar, Icon, Markdown, Text } from "@/shared/ui";
import type { BrandAvatarState } from "@/shared/ui";

import { showTrace, useTraceUpdates } from "../model/shown-trace";
import { useExecutionTimings } from "../model/use-execution-timings";
import { AnswerActions } from "./answer-actions";
import { AnswerChart } from "./answer-chart";
import { AnswerProgress } from "./answer-progress";
import { DashboardLink } from "./dashboard-link";

const styles = StyleSheet.create({
  answer: { gap: 10 },
  pressed: { opacity: 0.6 },
  trace: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 4,
    marginVertical: -6,
    minHeight: 44,
  },
});

export const ANSWER_AVATAR_SIZE = 32;

const textOf = (segments: readonly AnswerSegment[]): string =>
  segments
    .flatMap((segment) => (segment.kind === "markdown" ? [segment.text] : []))
    .join("\n\n");

const TraceLink = ({
  isLive,
  onPress,
}: {
  isLive: boolean;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.trace, pressed && styles.pressed]}
    >
      <Text size="callout" tone="muted">
        {isLive ? m.assistant_trace_title_live() : m.assistant_trace_title()}
      </Text>
      <Icon color={colors.mutedForeground} name="chevron-right" size={16} />
    </Pressable>
  );
};

export const Answer = ({
  avatarState,
  isLive,
  isRetry,
  message,
  onMakeDashboard,
  onRetry,
  startedAt,
  status,
}: {
  avatarState: BrandAvatarState | undefined;
  isLive: boolean;
  isRetry: boolean;
  message: UIMessage;
  onMakeDashboard: (() => void) | undefined;
  onRetry: ((messageId: string) => void) | undefined;
  startedAt: number | undefined;
  status: ChatStatus;
}) => {
  const router = useRouter();
  const trace = traceOf(message.parts, isLive);
  const timings = useExecutionTimings(message.parts, isLive, startedAt);
  const segments = trace.steps.flatMap((step) => step.answer);
  const text = textOf(segments);
  const dashboards = savedDashboardsOf(message.parts);
  const hasChart = segments.some(({ kind }) => kind === "chart");
  const hasSteps = trace.steps.some(
    ({ thinking, tools }) => tools.length > 0 || thinking !== null
  );

  const retry = onRetry ? () => onRetry(message.id) : undefined;
  const shown = { isLive, message, onRetry: retry, timings };

  useTraceUpdates(shown);

  return (
    <View style={styles.answer}>
      <BrandAvatar
        isAnimated={avatarState !== undefined}
        size={ANSWER_AVATAR_SIZE}
        state={avatarState ?? "idle"}
      />
      {hasSteps ? (
        <TraceLink
          isLive={isLive}
          onPress={() => {
            showTrace(shown);
            router.push("/conversation/trace");
          }}
        />
      ) : null}
      {isLive ? (
        <AnswerProgress
          isRetry={isRetry}
          status={status}
          timings={timings}
          trace={trace}
        />
      ) : null}
      {segments.map((segment, index) =>
        segment.kind === "markdown" ? (
          <Markdown key={index}>{segment.text}</Markdown>
        ) : (
          <AnswerChart
            isDrawing={!segment.closed}
            key={index}
            program={segment.code}
          />
        )
      )}
      {dashboards.map((dashboard) => (
        <DashboardLink dashboard={dashboard} key={dashboard.dashboardId} />
      ))}
      {!isLive && text !== "" ? (
        <AnswerActions
          onMakeDashboard={
            hasChart && dashboards.length === 0 ? onMakeDashboard : undefined
          }
          onRetry={retry}
          text={text}
        />
      ) : null}
    </View>
  );
};
