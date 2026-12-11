import { afterAll, afterEach, describe, expect, it, spyOn } from "bun:test";

import { ORPCError } from "@orpc/client";
import type { MutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";

Object.defineProperty(globalThis, "window", { configurable: true, value: {} });

const { createQueryClient, shouldRetryQuery } = await import("./orpc");

const toastError = spyOn(toast, "error");

afterAll(() => {
  Reflect.deleteProperty(globalThis, "window");
  toastError.mockRestore();
});

const failMutation = async (options: MutationOptions<never, Error>) => {
  const queryClient = createQueryClient();
  const mutation = queryClient.getMutationCache().build(queryClient, {
    ...options,
    mutationFn: () => Promise.reject(new Error("offline")),
  });

  await mutation.execute().catch(() => null);
};

afterEach(() => {
  toastError.mockClear();
});

describe("a failed mutation", () => {
  it("shows the generic error toast when the caller handles nothing", async () => {
    await failMutation({});

    expect(toastError).toHaveBeenCalledTimes(1);
  });

  it("leaves the toast to the caller's own onError", async () => {
    await failMutation({ onError: () => null });

    expect(toastError).not.toHaveBeenCalled();
  });

  it("shows no toast when the error is shown inline", async () => {
    await failMutation({ meta: { errorShownInline: true } });

    expect(toastError).not.toHaveBeenCalled();
  });
});

describe("shouldRetryQuery", () => {
  it("does not retry 401, 403, or 404 errors", () => {
    const errors = [
      new ORPCError("UNAUTHORIZED", { status: 401 }),
      new ORPCError("FORBIDDEN", { status: 403 }),
      new ORPCError("NOT_FOUND", { status: 404 }),
    ];

    for (const error of errors) {
      expect(shouldRetryQuery(0, error)).toBe(false);
    }
  });

  it("still retries 408, 429, 5xx, and network errors", () => {
    const errors = [
      new ORPCError("REQUEST_TIMEOUT", { status: 408 }),
      new ORPCError("TOO_MANY_REQUESTS", { status: 429 }),
      new ORPCError("INTERNAL_SERVER_ERROR", { status: 500 }),
      new ORPCError("BAD_GATEWAY", { status: 502 }),
      new Error("Network request failed"),
    ];

    for (const error of errors) {
      expect(shouldRetryQuery(0, error)).toBe(true);
    }
  });

  it("is used as the default query retry", () => {
    const queryClient = createQueryClient();

    expect(queryClient.getDefaultOptions().queries?.retry).toBe(
      shouldRetryQuery,
    );
  });
});
