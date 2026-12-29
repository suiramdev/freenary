import { BANK_CONNECTION_RETURN_TARGETS } from "@freenary/domain/bank-connection";
import type { BankConnectionReturnTarget } from "@freenary/domain/bank-connection";
import {
  MOBILE_APP_ORIGIN,
  MOBILE_BANK_CALLBACK_PATH,
} from "@freenary/domain/mobile-app";
import { Option } from "effect";

export type CallbackDestination = BankConnectionReturnTarget;

const isReturnTarget = (value: unknown): value is CallbackDestination =>
  BANK_CONNECTION_RETURN_TARGETS.some((target) => target === value);

const parseCallbackDestination = Option.liftThrowable(
  (state: string): CallbackDestination => {
    // SAFETY: the state is unverified, and is only trusted far enough to compare one field against our own return targets
    const parsed = JSON.parse(state) as { returnTo?: unknown };

    return isReturnTarget(parsed.returnTo) ? parsed.returnTo : "onboarding";
  }
);

export const callbackDestination = (state: string): CallbackDestination =>
  Option.getOrElse(
    parseCallbackDestination(state),
    () => "onboarding" as const
  );

export const mobileCallbackUrl = (
  providerId: string,
  params: Record<string, string>
): string =>
  `${MOBILE_APP_ORIGIN}${MOBILE_BANK_CALLBACK_PATH}/${encodeURIComponent(providerId)}?${new URLSearchParams(params)}`;
