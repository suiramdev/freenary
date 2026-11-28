#!/usr/bin/env bun
import { spawnSync } from "node:child_process";

const MIGRATIONS_DIR = "packages/db/prisma/migrations";
const SUCCESS = 0;
const FAILURE = 1;

/**
 * The added migration folders that sort before the newest migration already
 * on the base branch. Migration folders sort lexicographically, so a folder
 * is out of order when its name is smaller than the newest base folder name.
 */
export const outOfOrderMigrations = (
  baseMigrationNames: string[],
  addedMigrationNames: string[],
): string[] => {
  const newest = [...baseMigrationNames].sort().pop();
  if (newest === undefined) {
    return [];
  }
  return addedMigrationNames.filter((name) => name < newest).sort();
};

/** The migration folder name for each changed path under `packages/db/prisma/migrations/`. */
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
  return [...names].sort();
};

const gitLines = (args: string[]): string[] => {
  const result = spawnSync("git", args, { encoding: "utf-8" });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${result.stderr.trim()}`);
  }
  return result.stdout
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
};

const main = (): number => {
  const baseRef = process.argv[2] ?? "origin/dev";
  let baseNames: string[];
  let addedNames: string[];
  try {
    baseNames = migrationFolderNames(
      gitLines(["ls-tree", "-r", "--name-only", baseRef, "--", MIGRATIONS_DIR]),
    );
    addedNames = migrationFolderNames(
      gitLines([
        "diff",
        "--name-only",
        "--diff-filter=A",
        `${baseRef}...HEAD`,
        "--",
        MIGRATIONS_DIR,
      ]),
    );
  } catch (error) {
    process.stderr.write(
      `check-migration-order: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return FAILURE;
  }
  const newest = [...baseNames].sort().pop();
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
