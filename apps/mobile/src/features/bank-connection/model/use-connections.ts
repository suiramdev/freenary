import type { AppRouter } from "@freenary/api/routers/index";
import type { InferRouterOutputs } from "@orpc/server";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";

type Outputs = InferRouterOutputs<AppRouter>["bankConnection"];

export type BankConnection = Outputs["listConnections"]["connections"][number];

export type BankInstitution = Outputs["listInstitutions"]["banks"][number];

export type ConnectedAccount = BankConnection["accounts"][number];

const NO_CONNECTIONS: readonly BankConnection[] = [];

export const useConnections = () => {
  const query = useQuery(orpc.bankConnection.listConnections.queryOptions());

  return {
    connections: query.data?.connections ?? NO_CONNECTIONS,
    isMissing: query.isError && query.data === undefined,
    isPending: query.isPending,
    refetch: query.refetch,
  };
};
