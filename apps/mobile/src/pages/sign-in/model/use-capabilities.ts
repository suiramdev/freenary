import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/api";

export const useCapabilities = () =>
  useQuery({
    ...orpc.auth.capabilities.queryOptions(),
    meta: { errorShownInline: true, keepOffline: false },
  });

export type AuthCapabilities = NonNullable<
  ReturnType<typeof useCapabilities>["data"]
>;

export type OauthProvider = AuthCapabilities["oauth"][number];
