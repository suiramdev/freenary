import { probeEmailSettings } from "@freenary/email/probe";
import { emailSettingsOf } from "@freenary/email/registry";
import type { ServerSettings } from "@freenary/instance-config/candidate";
import {
  findIntegration,
  isOffVariant,
} from "@freenary/instance-config/integrations";
import { IntegrationProbeFailed } from "@freenary/instance-config/probe";
import { Effect, Option } from "effect";

import { probeAssistantEndpoint } from "../assistant/probe";
import { probeClassifier } from "../categorisation/classifier/probe";
import { probePowensCredentials } from "../providers/powens/probe";

export type IntegrationProbe = (
  candidate: ServerSettings
) => Effect.Effect<void, IntegrationProbeFailed>;

const absent = (
  integrationId: string,
  variantId: string,
  key: string
): Effect.Effect<never, IntegrationProbeFailed> =>
  Effect.fail(
    new IntegrationProbeFailed({
      integrationId,
      reason: { detail: key, kind: "invalid" },
      variantId,
    })
  );

const probePowens: IntegrationProbe = (candidate) => {
  const { POWENS_CLIENT_ID, POWENS_CLIENT_SECRET, POWENS_DOMAIN } = candidate;

  if (
    POWENS_DOMAIN === undefined ||
    POWENS_CLIENT_ID === undefined ||
    POWENS_CLIENT_SECRET === undefined
  ) {
    return absent("banking", "powens", "POWENS_DOMAIN");
  }

  return probePowensCredentials({
    clientId: POWENS_CLIENT_ID,
    clientSecret: POWENS_CLIENT_SECRET,
    domain: POWENS_DOMAIN,
  });
};

const probeEmail: IntegrationProbe = (candidate) =>
  probeEmailSettings(emailSettingsOf(candidate));

const nothingToProbe: IntegrationProbe = () => Effect.void;

const probeAssistant: IntegrationProbe = (candidate) =>
  probeAssistantEndpoint(candidate);

const classifierProbes: Record<string, IntegrationProbe> = Object.fromEntries(
  Option.match(findIntegration("categorisation"), {
    onNone: () => [],
    onSome: (categorisation) =>
      categorisation.variants.map((variant) => [
        `categorisation:${variant.id}`,
        isOffVariant(categorisation, variant)
          ? nothingToProbe
          : probeClassifier(variant.id),
      ]),
  })
);

const probes: Record<string, IntegrationProbe> = {
  ...classifierProbes,
  "assistant:disabled": nothingToProbe,
  "assistant:openai-compatible": probeAssistant,
  "banking:disabled": nothingToProbe,
  "banking:mock": nothingToProbe,
  "banking:powens": probePowens,
  "email:disabled": nothingToProbe,
  "email:resend": probeEmail,
  "email:smtp": probeEmail,
};

export const findProbe = (
  integrationId: string,
  variantId: string
): Option.Option<IntegrationProbe> =>
  Option.fromNullishOr(probes[`${integrationId}:${variantId}`]);

const PROBE_DETAIL_MAX_LENGTH = 300;

export const capProbeDetail = (detail: string): string =>
  [...detail].slice(0, PROBE_DETAIL_MAX_LENGTH).join("");
