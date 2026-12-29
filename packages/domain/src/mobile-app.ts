import { Option } from "effect";

import { isNewer, parseVersion } from "./version";

export const MOBILE_APP_SCHEME = "freenary";

export const MOBILE_APP_ORIGIN = `${MOBILE_APP_SCHEME}://`;

export const MOBILE_BANK_CALLBACK_PATH = "bank-callback";

export const MINIMUM_APP_VERSION = "0.1.0";

export const MINIMUM_SERVER_VERSION = "0.5.0";

export interface ServerVersion {
  readonly minimumAppVersion: string;
  readonly version: string | null;
}

export type ServerCompatibility =
  | "app-too-old"
  | "compatible"
  | "server-too-old";

const isBelow = (version: string, minimum: string): boolean =>
  Option.getOrElse(
    Option.zipWith(
      parseVersion(version),
      parseVersion(minimum),
      (running, required) => isNewer(required, running)
    ),
    () => false
  );

export const serverCompatibility = (
  appVersion: string,
  server: ServerVersion
): ServerCompatibility => {
  if (
    server.version !== null &&
    isBelow(server.version, MINIMUM_SERVER_VERSION)
  ) {
    return "server-too-old";
  }

  return isBelow(appVersion, server.minimumAppVersion)
    ? "app-too-old"
    : "compatible";
};
