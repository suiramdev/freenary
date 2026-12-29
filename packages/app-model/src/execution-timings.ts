import type { UIMessage } from "ai";

import { isToolPart, reasoningTimingKey } from "./assistant-execution";

export interface Timing {
  startedAt: number;
  endedAt?: number;
}

export type ExecutionTimings = ReadonlyMap<string, Timing>;

export const TURN_TIMING_KEY = "turn";

const isSettledTool = (state: string): boolean =>
  state === "output-available" ||
  state === "output-error" ||
  state === "output-denied";

export const nextTimings = (
  previous: ExecutionTimings,
  {
    live,
    now,
    parts,
    startedAt,
  }: {
    live: boolean;
    now: number;
    parts: UIMessage["parts"];
    startedAt: number | undefined;
  }
): ExecutionTimings => {
  const next = new Map(previous);
  let changed = false;

  const open = (key: string, at = now) => {
    if (!next.has(key)) {
      next.set(key, { startedAt: at });
      changed = true;
    }
  };

  const close = (key: string) => {
    const timing = next.get(key);

    if (timing && timing.endedAt === undefined) {
      next.set(key, { ...timing, endedAt: now });
      changed = true;
    }
  };

  if (live) {
    open(TURN_TIMING_KEY, startedAt ?? now);

    for (const [index, part] of parts.entries()) {
      if (isToolPart(part)) {
        open(part.toolCallId);

        if (isSettledTool(part.state)) {
          close(part.toolCallId);
        }
      } else if (part.type === "reasoning") {
        const key = reasoningTimingKey(index);
        open(key);

        if (part.state !== "streaming") {
          close(key);
        }
      }
    }
  } else {
    for (const key of next.keys()) {
      close(key);
    }
  }

  return changed ? next : previous;
};

export const durationOf = (timing: Timing | undefined): number | undefined =>
  timing?.endedAt === undefined ? undefined : timing.endedAt - timing.startedAt;

export const spanOf = (
  timings: ExecutionTimings,
  keys: string[]
): number | undefined => {
  const ended = keys.flatMap((key) => {
    const timing = timings.get(key);

    return timing?.endedAt === undefined
      ? []
      : [{ ...timing, endedAt: timing.endedAt }];
  });

  if (ended.length === 0 || ended.length < keys.length) {
    return undefined;
  }

  return (
    Math.max(...ended.map((timing) => timing.endedAt)) -
    Math.min(...ended.map((timing) => timing.startedAt))
  );
};
