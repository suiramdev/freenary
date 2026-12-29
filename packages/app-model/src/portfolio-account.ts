import type { AppRouter } from "@freenary/api/routers/index";
import type { InferRouterOutputs } from "@orpc/server";

export type PortfolioAccount =
  InferRouterOutputs<AppRouter>["portfolio"]["getOverview"]["accounts"][number];
