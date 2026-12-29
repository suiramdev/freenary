import {
  MOBILE_APP_ORIGIN,
  MOBILE_BANK_CALLBACK_PATH,
} from "@freenary/domain/mobile-app";
import { z } from "zod";

export const BANK_CALLBACK_URL = `${MOBILE_APP_ORIGIN}${MOBILE_BANK_CALLBACK_PATH}`;

const routeParams = z
  .record(z.string(), z.union([z.string(), z.array(z.string())]).optional())
  .transform((params) =>
    Object.fromEntries(
      Object.entries(params).flatMap(([key, value]) => {
        const [text] = [value].flat();

        return text === undefined ? [] : [[key, text]];
      })
    )
  );

export type BankCallbackParams = Record<string, string>;

export const callbackParamsOf = (
  received: z.input<typeof routeParams>
): { params: BankCallbackParams; providerId: string } => {
  const { provider = "", ...params } = routeParams.parse(received);

  return { params, providerId: provider };
};

export const bankCallbackHref = (url: string) => {
  const { pathname, searchParams } = new URL(url);

  return {
    params: {
      ...Object.fromEntries<string>(searchParams.entries()),
      provider: decodeURIComponent(pathname.replaceAll("/", "")),
    } satisfies BankCallbackParams & { provider: string },
    pathname: "/bank-callback/[provider]" as const,
  };
};
