import { orpc } from "@/shared/api";

export const recurringQueryOptions = () => ({
  ...orpc.budget.getRecurring.queryOptions(),
  meta: { errorShownInline: true },
});
