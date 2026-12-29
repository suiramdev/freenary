import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { askAuth, queryClient } from "@/shared/api";

export interface SessionAccount {
  readonly email: string;
  readonly firstName: string;
  readonly hasTwoFactor: boolean;
  readonly lastName: string;
}

const SESSION_KEY = ["session"] as const;

const INLINE = { errorShownInline: true };

const readAccount = async (): Promise<SessionAccount> => {
  const answer = await askAuth((client) => client.getSession());

  if (answer === null) {
    throw new Error("The server knows no session");
  }

  const { user } = answer;

  return {
    email: user.email,
    firstName: user.name,
    hasTwoFactor: user.twoFactorEnabled === true,
    lastName: user.lastName ?? "",
  };
};

export const accountQueryOptions = () =>
  queryOptions({
    meta: INLINE,
    queryFn: readAccount,
    queryKey: [...SESSION_KEY, "account"],
  });

const passkeyList = z.array(z.unknown());

export const passkeyCountQueryOptions = () =>
  queryOptions({
    meta: INLINE,
    queryFn: async () =>
      passkeyList.parse(
        await askAuth((client) =>
          client.$fetch<unknown[]>("/passkey/list-user-passkeys")
        )
      ).length,
    queryKey: [...SESSION_KEY, "passkeys"],
  });

export const refreshAccount = (): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: SESSION_KEY });
