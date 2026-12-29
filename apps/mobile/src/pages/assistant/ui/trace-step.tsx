import { toolStatusOf } from "@freenary/app-model/assistant-execution";
import type { ToolUIPart } from "ai";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Button, Icon, Markdown, Text } from "@/shared/ui";

import { formatDuration } from "../lib/format-duration";
import {
  assistantToolPurpose,
  toolParametersOf,
  toolPeriodOf,
  toolResultSummary,
} from "../model/tool-details";
import { assistantToolLabel } from "../model/tool-labels";
import { StepIcon } from "./progress-row";

const MONOSPACE = Platform.select({ default: "monospace", ios: "Menlo" });
const PAYLOAD_HEIGHT = 220;

const styles = StyleSheet.create({
  code: { borderRadius: 12, maxHeight: PAYLOAD_HEIGHT },
  codeContent: { padding: 12 },
  codeText: { fontFamily: MONOSPACE, fontSize: 12, lineHeight: 18 },
  detail: { gap: 14, paddingBottom: 16, paddingHorizontal: 16 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  panel: { gap: 6 },
  parameter: { flexDirection: "row", gap: 16, justifyContent: "space-between" },
  parameterValue: { flexShrink: 1, textAlign: "right" },
  pressed: { opacity: 0.6 },
  text: { flex: 1 },
});

const StepRow = ({
  children,
  detail,
  durationMs,
  icon,
  isInitiallyOpen = false,
  label,
}: {
  children: ReactNode;
  detail?: string;
  durationMs: number | undefined;
  icon: ReactNode;
  isInitiallyOpen?: boolean;
  label: string;
}) => {
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((open) => !open)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        {icon}
        <View style={styles.text}>
          <Text>{label}</Text>
          {detail ? (
            <Text size="footnote" tabular tone="muted">
              {detail}
            </Text>
          ) : null}
        </View>
        {durationMs === undefined ? null : (
          <Text size="footnote" tabular tone="muted">
            {formatDuration(durationMs)}
          </Text>
        )}
        <Icon
          color={colors.mutedForeground}
          name={isOpen ? "chevron-down" : "chevron-right"}
          size={18}
        />
      </Pressable>
      {isOpen ? <View style={styles.detail}>{children}</View> : null}
    </View>
  );
};

const Panel = ({
  children,
  heading,
}: {
  children: ReactNode;
  heading: string;
}) => (
  <View style={styles.panel}>
    <Text
      accessibilityRole="header"
      size="footnote"
      tone="muted"
      weight="medium"
    >
      {heading}
    </Text>
    {children}
  </View>
);

const Payload = ({ content }: { content: unknown }) => {
  const colors = useColors();

  return (
    <ScrollView
      contentContainerStyle={styles.codeContent}
      nestedScrollEnabled
      style={[styles.code, { backgroundColor: colors.nativeFill }]}
    >
      <Text selectable style={styles.codeText}>
        {JSON.stringify(content, null, 2)}
      </Text>
    </ScrollView>
  );
};

const Parameters = ({ input }: { input: ToolUIPart["input"] }) => {
  const parameters = toolParametersOf(input);

  return (
    <Panel heading={m.assistant_tool_parameters()}>
      {parameters.length === 0 ? (
        <Text size="small">{m.assistant_tool_no_parameters()}</Text>
      ) : null}
      {parameters.map(({ label, value }) => (
        <View accessible key={label} style={styles.parameter}>
          <Text size="small" tone="muted">
            {label}
          </Text>
          <Text size="small" style={styles.parameterValue} tabular>
            {value}
          </Text>
        </View>
      ))}
    </Panel>
  );
};

export const ToolStep = ({
  durationMs,
  isLive,
  onRetry,
  tool,
}: {
  durationMs: number | undefined;
  isLive: boolean;
  onRetry: (() => void) | undefined;
  tool: ToolUIPart;
}) => {
  const status = toolStatusOf(tool, isLive);
  const isFailed = status === "failed";
  const summary = status === "completed" ? toolResultSummary(tool) : undefined;
  const period = toolPeriodOf(tool.input);
  const purpose = assistantToolPurpose(tool.type);

  return (
    <StepRow
      detail={period ?? purpose}
      durationMs={durationMs}
      icon={<StepIcon isQuiet status={status} />}
      isInitiallyOpen={isFailed}
      label={assistantToolLabel(tool.type)}
    >
      {period && purpose ? (
        <Text size="small" tone="muted">
          {purpose}
        </Text>
      ) : null}
      <Parameters input={tool.input} />
      {tool.input === undefined ? null : (
        <Panel heading={m.assistant_tool_raw_input()}>
          <Payload content={tool.input} />
        </Panel>
      )}
      {status === "completed" ? (
        <Panel heading={m.assistant_tool_result()}>
          {summary ? <Text size="small">{summary}</Text> : null}
          <Payload content={tool.output} />
        </Panel>
      ) : null}
      {isFailed ? (
        <Panel heading={m.assistant_tool_error()}>
          <Text size="small" tone="destructive">
            {tool.errorText}
          </Text>
        </Panel>
      ) : null}
      {isFailed && onRetry ? (
        <Button
          icon="rotate-cw"
          label={m.assistant_retry()}
          onPress={onRetry}
          size="compact"
          variant="secondary"
        />
      ) : null}
    </StepRow>
  );
};

export const ThoughtStep = ({
  durationMs,
  isThinking,
  text,
}: {
  durationMs: number | undefined;
  isThinking: boolean;
  text: string;
}) => (
  <StepRow
    durationMs={durationMs}
    icon={<StepIcon isQuiet status={isThinking ? "running" : "completed"} />}
    label={
      isThinking
        ? m.assistant_thinking_streaming()
        : m.assistant_thinking_done()
    }
  >
    <Markdown isMuted size="small">
      {text}
    </Markdown>
  </StepRow>
);
