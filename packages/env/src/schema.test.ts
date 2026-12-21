import { beforeAll, describe, expect, it } from "bun:test";

import { z } from "zod";

import { serverEnvSchema } from "./schema";

const timeout = serverEnvSchema.TRANSACTION_CLASSIFIER_TIMEOUT_MS;

describe("TRANSACTION_CLASSIFIER_TIMEOUT_MS", () => {
  it("waits 10 seconds when unset", () => {
    expect(
      z.object({ TRANSACTION_CLASSIFIER_TIMEOUT_MS: timeout }).parse({})
    ).toEqual({ TRANSACTION_CLASSIFIER_TIMEOUT_MS: 10_000 });
  });

  it("reads a longer limit for a slow local model", () => {
    expect(timeout.parse("30000")).toBe(30_000);
  });

  it("accepts the bounds of its range", () => {
    expect(timeout.parse("1000")).toBe(1000);
    expect(timeout.parse("120000")).toBe(120_000);
  });

  it("refuses a value outside 1000 to 120000, or not a whole number", () => {
    for (const refused of ["999", "120001", "1500.5", "ten"]) {
      expect(timeout.safeParse(refused).success).toBe(false);
    }
  });
});

describe("background sync minutes", () => {
  const powens = serverEnvSchema.POWENS_BACKGROUND_SYNC_MINUTES;
  const enableBanking = serverEnvSchema.ENABLE_BANKING_BACKGROUND_SYNC_MINUTES;

  it("syncs Powens every hour and Enable Banking every 8 hours when unset", () => {
    expect(
      z
        .object({
          ENABLE_BANKING_BACKGROUND_SYNC_MINUTES: enableBanking,
          POWENS_BACKGROUND_SYNC_MINUTES: powens,
        })
        .parse({})
    ).toEqual({
      ENABLE_BANKING_BACKGROUND_SYNC_MINUTES: 480,
      POWENS_BACKGROUND_SYNC_MINUTES: 60,
    });
  });

  it("accepts 0, which turns the background sync off", () => {
    expect(powens.parse("0")).toBe(0);
    expect(enableBanking.parse("0")).toBe(0);
  });

  it("accepts the bounds of each provider's range", () => {
    expect(powens.parse("15")).toBe(15);
    expect(enableBanking.parse("360")).toBe(360);
    expect(enableBanking.parse("10080")).toBe(10_080);
  });

  it("refuses an interval that would exceed the provider's limits, or not a whole number", () => {
    for (const refused of ["14", "-5", "10081", "30.5", "hourly"]) {
      expect(powens.safeParse(refused).success).toBe(false);
    }

    expect(enableBanking.safeParse("359").success).toBe(false);
  });
});

describe("POWENS_DOMAIN", () => {
  const domain = serverEnvSchema.POWENS_DOMAIN;

  it("accepts a Powens slug, with or without .biapi.pro", () => {
    for (const accepted of [
      "acme-sandbox",
      "acme-sandbox.biapi.pro",
      "acme-sandbox.biapi.pro/",
    ]) {
      expect(domain.safeParse(accepted).success).toBe(true);
    }
  });

  it("refuses a value that points at another host", () => {
    for (const refused of [
      "evil.test/",
      "evil.test#",
      "evil.test?",
      "user@evil.test",
      "acme.evil.test",
    ]) {
      expect(domain.safeParse(refused).success).toBe(false);
    }
  });
});

const DEVELOPMENT_AUTH_SECRET = "dev_secret_change_me_at_least_32chars";

const outputOf = ({ stdout, stderr }: Bun.SyncSubprocess<"pipe", "pipe">) =>
  `${stdout.toString().trim()}${stderr.toString().trim()}`;

const parseSecretUnder = (nodeEnv: string, secret: string) =>
  outputOf(
    Bun.spawnSync(
      [
        process.execPath,
        "-e",
        `const { serverEnvSchema } = await import("./schema.ts");
       const result = serverEnvSchema.BETTER_AUTH_SECRET.safeParse(${JSON.stringify(secret)});
       console.log(result.success ? "accepted" : result.error.issues[0].message);`,
      ],
      { cwd: import.meta.dir, env: { ...process.env, NODE_ENV: nodeEnv } }
    )
  );

describe("BETTER_AUTH_SECRET", () => {
  const verdicts = {
    developmentSecretInDevelopment: "",
    developmentSecretInProduction: "",
    generatedSecretInProduction: "",
  };

  beforeAll(() => {
    verdicts.developmentSecretInProduction = parseSecretUnder(
      "production",
      DEVELOPMENT_AUTH_SECRET
    );

    verdicts.generatedSecretInProduction = parseSecretUnder(
      "production",
      "a".repeat(64)
    );

    verdicts.developmentSecretInDevelopment = parseSecretUnder(
      "development",
      DEVELOPMENT_AUTH_SECRET
    );
  });

  it("refuses the development secret in production", () => {
    expect(verdicts.developmentSecretInProduction).toContain(
      "the development secret is public and is refused in production"
    );
  });

  it("accepts a generated secret in production", () => {
    expect(verdicts.generatedSecretInProduction).toBe("accepted");
  });

  it("keeps the development secret outside production", () => {
    expect(verdicts.developmentSecretInDevelopment).toBe("accepted");
  });
});
