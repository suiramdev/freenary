import { describe, expect, test } from "bun:test";

import {
  migrationFolderNames,
  outOfOrderMigrations,
} from "./check-migration-order";

const NEWEST_ON_DEV = "20261230120000_account_exclusion_and_reasons";

const BASE = [
  "20261201120000_add_notifications",
  "20261210120000_add_user_timezone",
  NEWEST_ON_DEV,
];

describe("outOfOrderMigrations", () => {
  test("a migration created today sorts before the newest migration on dev", () => {
    expect(
      outOfOrderMigrations(BASE, ["20261128120000_add_example"]),
    ).toEqual(["20261128120000_add_example"]);
  });

  test("a migration dated after the newest migration on dev is in order", () => {
    expect(
      outOfOrderMigrations(BASE, ["20261231120000_add_example"]),
    ).toEqual([]);
  });

  test("only the out-of-order folders are reported, in order", () => {
    expect(
      outOfOrderMigrations(BASE, [
        "20261231120000_add_example",
        "20261128120000_add_first",
        "20261215120000_add_second",
      ]),
    ).toEqual(["20261128120000_add_first", "20261215120000_add_second"]);
  });

  test("no added migration passes", () => {
    expect(outOfOrderMigrations(BASE, [])).toEqual([]);
  });

  test("no migration on the base branch passes", () => {
    expect(
      outOfOrderMigrations([], ["20261128120000_add_example"]),
    ).toEqual([]);
  });
});

describe("migrationFolderNames", () => {
  test("extracts the folder name from migration file paths", () => {
    expect(
      migrationFolderNames([
        "packages/db/prisma/migrations/20261128120000_add_example/migration.sql",
        "packages/db/prisma/migrations/20261230120000_account_exclusion_and_reasons/migration.sql",
        "packages/db/prisma/schema.prisma",
      ]),
    ).toEqual([
      "20261128120000_add_example",
      "20261230120000_account_exclusion_and_reasons",
    ]);
  });

  test("the same folder is listed once", () => {
    expect(
      migrationFolderNames([
        "packages/db/prisma/migrations/20261128120000_add_example/migration.sql",
        "packages/db/prisma/migrations/20261128120000_add_example/README.md",
      ]),
    ).toEqual(["20261128120000_add_example"]);
  });
});
