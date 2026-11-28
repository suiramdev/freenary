#!/usr/bin/env bun
import { Result } from "effect";

const MIGRATIONS_DIR = "packages/db/prisma/migrations";

const SUCCESS = 0;

const FAILURE = 1;

export const outOfOrderMigrations = (
  baseMigrationNames: string[],
  addedMigrationNames: string[],
): string[] => {
  const newest = [...baseMigrationNames].toSorted().pop();

  if (newest === undefined) {
    return [];
  }

  return addedMigrationNames.filter((name) => name < newest).toSorted();
};

export const migrationFolderNames = (paths: string[]): string[] => {
  const names = new Set<string>();

  for (const path of paths) {
    const match =
      /^packages\/db\/prisma\/migrations\/(?<name>[^/]+)\//u.exec(path);

    const name = match?.groups?.name;

    if (name !== undefined) {
      names.add(name);
    }
  }

  return [...names].toSorted();
};

const gitLines = (args: string[]): Result.Result<string[], Error> =>
  Result.try({
    try: () => {
      const spawned = Bun.spawnSync(["git", ...args]);

      if (spawned.exitCode !== 0) {
        throw new Error(
          `git ${args.join(" ")} failed: ${spawned.stderr.toString("utf-8").trim()}`,
        );
      }

      const text = spawned.stdout.toString("utf-8");

      return text.split("\n").flatMap((line) => {
        const trimmed = line.trim();

        return trimmed === "" ? [] : [trimmed];
      });
    },
    catch: (error) =>
      error instanceof Error ? error : new Error(String(error)),
  });

const main = (): number => {
  const baseRef = process.argv[2] ?? "origin/dev";

  const baseResult = gitLines([
    "ls-tree",
    "-r",
    "--name-only",
    baseRef,
    "--",
    MIGRATIONS_DIR,
  ]);

  if (Result.isFailure(baseResult)) {
    process.stderr.write(
      `check-migration-order: ${baseResult.failure.message}\n`,
    );

    return FAILURE;
  }

  const addedResult = gitLines([
    "diff",
    "--name-only",
    "--diff-filter=A",
    `${baseRef}...HEAD`,
    "--",
    MIGRATIONS_DIR,
  ]);

  if (Result.isFailure(addedResult)) {
    process.stderr.write(
      `check-migration-order: ${addedResult.failure.message}\n`,
    );

    return FAILURE;
  }

  const baseNames = migrationFolderNames(baseResult.success);

  const addedNames = migrationFolderNames(addedResult.success);

  const newest = [...baseNames].toSorted().pop();

  const outOfOrder = outOfOrderMigrations(baseNames, addedNames);

  if (outOfOrder.length > 0) {
    for (const name of outOfOrder) {
      process.stderr.write(
        `check-migration-order: migration ${name} sorts before the newest migration on ${baseRef} (${newest}); rename it so it sorts after ${newest}.\n`,
      );
    }

    return FAILURE;
  }

  process.stdout.write(
    `check-migration-order: no added migration sorts before the newest migration on ${baseRef}${newest === undefined ? "" : ` (${newest})`}\n`,
  );

  return SUCCESS;
};

if (import.meta.main) {
  process.exitCode = main();
}
