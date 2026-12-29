import { SERVER_MODEL } from "@freenary/app-model/assistant-model-choice";
import type { ReasoningEffort } from "@freenary/domain/assistant-subscription";
import { DefaultChatTransport } from "ai";
import { Temporal } from "temporal-polyfill";

import { getLocale } from "@/paraglide/runtime.js";
import { server, sessionCookie } from "@/shared/api";

export interface ChatTransportOptions {
  dashboardId: string | undefined;
  effort: ReasoningEffort | null;
  selected: string | null;
}

export const createChatTransport = ({
  dashboardId,
  effort,
  selected,
}: ChatTransportOptions) =>
  new DefaultChatTransport({
    api: `${server.require()}/ai/chat`,
    body: () => ({
      dashboardId,
      effort: effort ?? undefined,
      locale: getLocale(),
      source: selected ?? SERVER_MODEL,
      today: Temporal.Now.plainDateISO().toString(),
    }),
    credentials: "omit",
    headers: async () => ({ cookie: await sessionCookie() }),
  });
