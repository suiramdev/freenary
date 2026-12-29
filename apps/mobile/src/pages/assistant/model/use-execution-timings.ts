import { nextTimings } from "@freenary/app-model/execution-timings";
import type { ExecutionTimings } from "@freenary/app-model/execution-timings";
import type { UIMessage } from "ai";
import { useEffect, useState } from "react";
import { Temporal } from "temporal-polyfill";

export const useExecutionTimings = (
  parts: UIMessage["parts"],
  live: boolean,
  startedAt: number | undefined
): ExecutionTimings => {
  const [timings, setTimings] = useState<ExecutionTimings>(() => new Map());

  useEffect(() => {
    const now = Temporal.Now.instant().epochMilliseconds;

    // oxlint-disable-next-line react/set-state-in-effect -- the clock is the external system: a chunk's arrival time exists only when the effect runs
    setTimings((previous) =>
      nextTimings(previous, { live, now, parts, startedAt })
    );
  }, [live, parts, startedAt]);

  return timings;
};
