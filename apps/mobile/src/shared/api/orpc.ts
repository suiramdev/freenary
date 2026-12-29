import type { AppRouter } from "@freenary/api/routers/index";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { SimpleCsrfProtectionLinkPlugin } from "@orpc/client/plugins";
import type { RouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";

import { sessionCookie } from "./auth-client";
import { server } from "./server";
import { serverFetch } from "./server-fetch";

export type DataSource = RouterClient<AppRouter>;

const createDataSource = (
  serverUrl: () => string,
  headers: () => Promise<Record<string, string>>
): DataSource =>
  createORPCClient(
    new RPCLink({
      fetch: async (request, init) =>
        serverFetch(request.url, {
          ...init,
          body: request.method === "GET" ? undefined : await request.text(),
          headers: request.headers,
          method: request.method,
          signal: request.signal,
        }),
      headers,
      plugins: [new SimpleCsrfProtectionLinkPlugin()],
      url: () => `${serverUrl()}/rpc`,
    })
  );

const sessionHeaders = async (): Promise<Record<string, string>> => {
  const cookie = await sessionCookie();

  return cookie === "" ? {} : { cookie };
};

export const client = createDataSource(server.require, sessionHeaders);

export const visitServer = (url: string): DataSource =>
  createDataSource(
    () => url,
    () => Promise.resolve({})
  );

export const orpc = createTanstackQueryUtils(client);
