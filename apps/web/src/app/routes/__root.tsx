import { Toaster } from "@freenary/ui/components/sonner";
import { UiLabelsProvider } from "@freenary/ui/lib/labels";
import { SizeProvider } from "@freenary/ui/lib/size-context";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createMiddleware } from "@tanstack/react-start";
import { evlogErrorHandler } from "evlog/nitro/v3";
import { ThemeProvider } from "next-themes";
import { useMemo } from "react";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import type { orpc } from "@/shared/api";
import { publicServerUrlScript } from "@/shared/config";
import { isServer } from "@/shared/lib/is-server";

import { UNKNOWN_INSTANCE, getInstanceSetup } from "../api/get-instance";
import { UNKNOWN_VIEWER, getViewer } from "../api/get-viewer";
import { uiLabels } from "../ui-labels";

import appCss from "../styles/index.css?url";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

const RootDocument = () => {
  const locale = getLocale();
  const labels = useMemo(() => uiLabels(), [locale]);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          enableSystem
        >
          <SizeProvider defaultSize="compact">
            <UiLabelsProvider labels={labels}>
              <Outlet />
            </UiLabelsProvider>
          </SizeProvider>
          <Toaster containerAriaLabel={m.nav_notifications()} richColors />
        </ThemeProvider>
        <TanStackRouterDevtools position="bottom-left" />
        <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext<RouterAppContext>()({
  server: {
    middleware: [createMiddleware().server(evlogErrorHandler)],
  },

  beforeLoad: async () => {
    if (!isServer) {
      return { instance: UNKNOWN_INSTANCE, viewer: UNKNOWN_VIEWER };
    }

    const [instance, viewer] = await Promise.all([
      getInstanceSetup(),
      getViewer(),
    ]);

    return { instance, viewer };
  },

  head: () => {
    const serverUrlScript = publicServerUrlScript();

    return {
      meta: [
        {
          charSet: "utf-8",
        },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
        {
          title: "Freenary",
        },
      ],
      links: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/favicon.svg",
        },
        {
          rel: "icon",
          type: "image/png",
          href: "/favicon.png",
        },
        {
          rel: "stylesheet",
          href: appCss,
        },
      ],
      scripts: serverUrlScript ? [{ children: serverUrlScript }] : [],
    };
  },

  component: RootDocument,
});
