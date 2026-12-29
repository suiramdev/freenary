const GROUP = /.{1,4}/gu;

export const setupKeyOf = (totpUri: string): string =>
  new URL(totpUri).searchParams.get("secret") ?? "";

export const spacedKey = (key: string): string =>
  (key.match(GROUP) ?? []).join(" ");
