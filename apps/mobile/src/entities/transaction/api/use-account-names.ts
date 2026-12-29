import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";

export const useAccountNames = (): ReadonlyMap<string, string> => {
  const { data: overview } = useQuery(orpc.budget.getAccounts.queryOptions());

  return new Map(
    overview?.accounts.map(({ id, institutionName, name }) => [
      id,
      name ?? institutionName,
    ])
  );
};
