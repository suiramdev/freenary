import { bankLinkingOf } from "@freenary/app-model/bank-linking";
import type { BankLinking } from "@freenary/app-model/bank-linking";
import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";

export const useBankLinking = (): BankLinking => {
  const availability = useQuery(
    orpc.bankConnection.getProviderAvailability.queryOptions()
  );

  return bankLinkingOf({
    available: availability.data?.available,
    isError: availability.isError,
  });
};
