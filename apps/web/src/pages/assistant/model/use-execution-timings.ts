import { nextTimings } from "@freenary/app-model/execution-timings";
import type { ExecutionTimings } from "@freenary/app-model/execution-timings";
import type { UIMessage } from "ai";
import { useEffect, useState } from "react";

export {
  durationOf,
  spanOf,
  TURN_TIMING_KEY,
} from "@freenary/app-model/execution-timings";
export type { ExecutionTimings } from "@freenary/app-model/execution-timings";

export const useExecutionTimings = (
  parts: UIMessage["parts"],
  live: boolean,
  startedAt: number | undefined
): ExecutionTimings => {
  const [timings, setTimings] = useState<ExecutionTimings>(() => new Map());

  useEffect(() => {
    const now = Date.now();

    // eslint-disable-next-line react/set-state-in-effect -- the clock is the external system: a chunk's arrival time exists only when the effect runs
    setTimings((previous) =>
      nextTimings(previous, { live, now, parts, startedAt })
    );
  }, [parts, live, startedAt]);

  return timings;
};
