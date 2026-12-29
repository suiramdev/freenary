import { openBrowserAsync } from "expo-web-browser";

import { server } from "@/shared/api";

type WebSection = "account" | "services";

export const openWebSettings = (section: WebSection): void => {
  void openBrowserAsync(`${server.require()}/settings?section=${section}`);
};

export const openWebApp = (): void => {
  void openBrowserAsync(server.require());
};
