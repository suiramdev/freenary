import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/shared/api";

const readViewer = async () => {
  const { data: session } = await authClient().getSession();

  if (!session) {
    return null;
  }

  const { lastName, name, twoFactorEnabled } = session.user;

  return { hasTwoFactor: twoFactorEnabled === true, lastName, name };
};

export const useViewer = () =>
  useQuery({
    meta: { errorShownInline: true },
    queryFn: readViewer,
    queryKey: ["session", "viewer"],
  }).data ?? null;
