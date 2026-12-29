import type { AppRouter } from "@freenary/api/routers/index";
import { localDateOf } from "@freenary/app-model/date-boundary";
import type { InferRouterOutputs } from "@orpc/server";
import type { Temporal } from "temporal-polyfill";

import { orpc } from "@/shared/api";

export type SavingsGoal =
  InferRouterOutputs<AppRouter>["savingsGoals"]["list"]["goals"][number];

export const savingsGoalsQueryOptions = (today: Temporal.PlainDate) =>
  orpc.savingsGoals.list.queryOptions({
    input: { today: localDateOf(today) },
  });
