import { openBrowserAsync } from "expo-web-browser";
import { Linking } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RELEASES_URL, UPDATE_GUIDE_URL } from "@/shared/config";
import { Banner } from "@/shared/ui";

import type { ServerProblem } from "../lib/server-checks";

export const ServerProblemBanner = ({
  problem,
  webUrl,
}: {
  problem: ServerProblem;
  webUrl: string | null;
}) => {
  if (problem.kind === "unreachable") {
    return (
      <Banner
        text={m.mobile_connect_unreachable_text()}
        title={m.mobile_connect_unreachable_title()}
        tone="error"
      />
    );
  }

  if (problem.kind === "not-freenary") {
    return (
      <Banner
        action={{
          label: m.mobile_connect_server_old_action(),
          onPress: () => {
            void openBrowserAsync(UPDATE_GUIDE_URL);
          },
        }}
        text={m.mobile_connect_not_freenary_text()}
        title={m.mobile_connect_not_freenary_title()}
        tone="error"
      />
    );
  }

  if (problem.kind === "setup-unfinished") {
    return (
      <Banner
        action={{
          label: m.mobile_connect_setup_action(),
          onPress: () => {
            if (webUrl !== null) {
              void Linking.openURL(webUrl);
            }
          },
        }}
        text={m.mobile_connect_setup_text()}
        title={m.mobile_connect_setup_title()}
        tone="error"
      />
    );
  }

  const { minimum, version } = problem;

  return problem.kind === "server-too-old" ? (
    <Banner
      action={{
        label: m.mobile_connect_server_old_action(),
        onPress: () => {
          void openBrowserAsync(UPDATE_GUIDE_URL);
        },
      }}
      text={m.mobile_connect_server_old_text({ minimum, version })}
      title={m.mobile_connect_server_old_title()}
      tone="error"
    />
  ) : (
    <Banner
      action={{
        label: m.mobile_connect_app_old_action(),
        onPress: () => {
          void openBrowserAsync(RELEASES_URL);
        },
      }}
      text={m.mobile_connect_app_old_text({ minimum, version })}
      title={m.mobile_connect_app_old_title()}
      tone="error"
    />
  );
};
