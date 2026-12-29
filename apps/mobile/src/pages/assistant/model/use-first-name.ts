import { firstNameOf } from "@freenary/app-model/person-name";
import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/shared/api";

const readFirstName = async (): Promise<string | null> => {
  const { data: session } = await authClient().getSession();

  return session ? firstNameOf(session.user) : null;
};

export const useFirstName = (): string | null =>
  useQuery({
    meta: { errorShownInline: true },
    queryFn: readFirstName,
    queryKey: ["session", "first-name"],
  }).data ?? null;
