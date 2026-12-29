import { m } from "@/paraglide/messages.js";

import type { LinkedAccount } from "../api/security-queries";

export interface ProviderChoice {
  readonly label: string;
  readonly linkedAccountId: string | null;
  readonly providerId: string;
}

interface OfferedProvider {
  readonly id: string;
  readonly name: string | null;
}

export const PASSWORD_PROVIDER = "credential";

const KNOWN_LABELS: Readonly<Record<string, () => string>> = {
  apple: m.settings_accounts_provider_apple,
  google: m.settings_accounts_provider_google,
  oidc: m.settings_accounts_provider_sso,
};

const labelOf = (id: string, name: string | null = null): string =>
  name ?? KNOWN_LABELS[id]?.() ?? id;

export const providerChoices = (
  accounts: readonly LinkedAccount[],
  offered: readonly OfferedProvider[]
): ProviderChoice[] => {
  const linked = accounts.filter(
    ({ providerId }) => providerId !== PASSWORD_PROVIDER
  );

  return [
    ...offered.map(({ id, name }) => ({
      label: labelOf(id, name),
      linkedAccountId:
        linked.find(({ providerId }) => providerId === id)?.id ?? null,
      providerId: id,
    })),
    ...linked.flatMap(({ id: linkedAccountId, providerId }) =>
      offered.some(({ id }) => id === providerId)
        ? []
        : [{ label: labelOf(providerId), linkedAccountId, providerId }]
    ),
  ];
};
