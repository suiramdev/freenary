import { Option } from "effect";

const SCHEME = /^[a-z][a-z\d+.-]*:\/\//iu;

export type ServerAddress =
  | { readonly kind: "invalid" }
  | {
      readonly encrypted: boolean;
      readonly kind: "valid";
      readonly url: string;
    };

const parseUrl = Option.liftThrowable((address: string) => new URL(address));

const INVALID: ServerAddress = { kind: "invalid" };

export const parseServerAddress = (typed: string): ServerAddress => {
  const address = typed.trim();

  if (address === "" || /\s/u.test(address)) {
    return INVALID;
  }

  const parsed = parseUrl(
    SCHEME.test(address) ? address : `https://${address}`
  );

  if (Option.isNone(parsed)) {
    return INVALID;
  }

  const { host, password, protocol, username } = parsed.value;
  const isWeb = protocol === "https:" || protocol === "http:";

  if (!isWeb || host === "" || username !== "" || password !== "") {
    return INVALID;
  }

  return {
    encrypted: protocol === "https:",
    kind: "valid",
    url: `${protocol}//${host}`,
  };
};

export const serverHost = (url: string): string => url.replace(SCHEME, "");
