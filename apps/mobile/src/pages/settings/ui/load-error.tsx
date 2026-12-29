import type { UseQueryResult } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { Banner } from "@/shared/ui";

export const LoadError = ({
  query,
  title,
}: {
  query: Pick<UseQueryResult, "isFetching" | "refetch">;
  title: string;
}) => (
  <Banner
    action={{
      label: m.settings_retry(),
      loading: query.isFetching,
      onPress: () => {
        void query.refetch();
      },
    }}
    title={title}
    tone="error"
  />
);
