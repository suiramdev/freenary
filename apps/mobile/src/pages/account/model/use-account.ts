import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";

import { useConnections } from "@/features/bank-connection";
import { orpc } from "@/shared/api";

export const useAccount = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { connections } = useConnections();
  const overview = useQuery({
    ...orpc.portfolio.getOverview.queryOptions(),
    meta: { errorShownInline: true },
  });

  const connection = connections.find(({ accounts }) =>
    accounts.some((held) => held.id === id)
  );

  return {
    account: overview.data?.accounts.find((account) => account.id === id),
    connected: connection?.accounts.find((held) => held.id === id),
    connection,
    id,
    overview,
  };
};
