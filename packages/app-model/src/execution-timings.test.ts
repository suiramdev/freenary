import { describe, expect, it } from "bun:test";

import {
  durationOf,
  nextTimings,
  spanOf,
  TURN_TIMING_KEY,
} from "./execution-timings";

const LOOKUP = {
  input: {},
  toolCallId: "call",
  type: "tool-get_cash_flow",
} as const;

const STEP = { startedAt: 1000 };

describe("nextTimings", () => {
  const running = nextTimings(new Map(), {
    ...STEP,
    live: true,
    now: 1200,
    parts: [{ ...LOOKUP, state: "input-available" }],
  });

  it("times a lookup from its first chunk to its result", () => {
    const done = nextTimings(running, {
      ...STEP,
      live: true,
      now: 1600,
      parts: [{ ...LOOKUP, output: {}, state: "output-available" }],
    });

    expect(durationOf(running.get("call"))).toBeUndefined();
    expect(durationOf(done.get("call"))).toBe(400);
    expect(spanOf(done, ["call"])).toBe(400);
  });

  it("closes the turn when the answer stops", () => {
    const stopped = nextTimings(running, {
      ...STEP,
      live: false,
      now: 2000,
      parts: [],
    });

    expect(durationOf(stopped.get(TURN_TIMING_KEY))).toBe(1000);
    expect(
      nextTimings(stopped, { ...STEP, live: false, now: 9, parts: [] })
    ).toBe(stopped);
  });
});
