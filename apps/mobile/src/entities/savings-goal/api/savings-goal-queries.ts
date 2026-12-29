import type { AppRouter } from "@freenary/api/routers/index";
import { localDateOf } from "@freenary/app-model/date-boundary";
import type { InferRouterOutputs } from "@orpc/server";
import type { Temporal } from "temporal-polyfill";

import { orpc } from "@/shared/api";

export type SavingsGoals =
  InferRouterOutputs<AppRouter>["savingsGoals"]["list"];

export type SavingsGoal = SavingsGoals["goals"][number];

export const savingsGoalsQueryOptions = (today: Temporal.PlainDate) => ({
  ...orpc.savingsGoals.list.queryOptions({
    input: { today: localDateOf(today) },
  }),
  meta: { errorShownInline: true },
});
