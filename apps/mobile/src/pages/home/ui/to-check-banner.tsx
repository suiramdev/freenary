import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { notificationsQueryOptions } from "@/features/notifications";
import { m } from "@/paraglide/messages.js";
import { Banner } from "@/shared/ui";

export const ToCheckBanner = () => {
  const router = useRouter();
  const { data: list } = useQuery(notificationsQueryOptions());
  const count = (list?.notifications ?? [])
    .filter(({ type }) => type === "transactions_to_check")
    .reduce((total, notification) => total + notification.count, 0);

  if (count === 0) {
    return null;
  }

  return (
    <Banner
      action={{
        label: m.home_to_check_cta(),
        onPress: () => router.push("/to-check"),
      }}
      text={m.notifications_to_check_body()}
      title={m.notifications_to_check_title({ count })}
      tone="warning"
    />
  );
};
