#!/usr/bin/env bun
import { readFileSync } from "node:fs";

import { Glob } from "bun";
import ts from "typescript";
import { z } from "zod";

import { COLORS } from "../apps/mobile/src/shared/config/tokens";

const EXEMPTIONS_FILE = "platform-parity.json";
const OPENAPI_FILE = "docs/reference/openapi.json";
const STYLES_FILE = "packages/ui/src/styles/globals.css";

const SHARED_PACKAGE = "@freenary/app-model/";
const CACHE_KEYS = new Set(["key", "queryKey", "infiniteKey", "mutationKey"]);
const IGNORED_SOURCE = /\.test\.tsx?$|\/paraglide\//u;

export const MESSAGE = `A feature belongs in both apps/web and apps/mobile. Add it to the other app, or exempt it with a reason in ${EXEMPTIONS_FILE}. See "Web and mobile parity" in docs/reference/code-conventions.md.`;

const exemptionSchema = z.record(
  z.string(),
  z.strictObject({
    only: z.enum(["mobile", "web"]),
    reason: z.string().trim().min(1),
  })
);

const exemptionsSchema = z.strictObject({
  modules: exemptionSchema,
  procedures: exemptionSchema,
});

const openApiSchema = z.object({
  paths: z.record(
    z.string(),
    z.record(z.string(), z.object({ operationId: z.string() }))
  ),
});

const paletteSchema = z.record(
  z.string(),
  z.union([
    z.string().transform((value): Shades => ({ "": value })),
    z.record(z.string(), z.string()),
  ])
);

type Exemptions = z.infer<typeof exemptionsSchema>;

type App = "mobile" | "web";

type Uses = Record<App, ReadonlySet<string>>;

type Shades = Readonly<Record<string, string>>;

type Palette = Readonly<Record<string, Shades | string>>;

export const parseExemptions = (text: string): Exemptions =>
  exemptionsSchema.parse(JSON.parse(text));

export const proceduresIn = (
  file: string,
  source: string,
  known: ReadonlySet<string>
): Set<string> => {
  const found = new Set<string>();

  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isPropertyAccessExpression(node.expression)
    ) {
      const name = `${node.expression.name.text}.${node.name.text}`;
      const { parent } = node;
      const isCacheKey =
        ts.isPropertyAccessExpression(parent) &&
        CACHE_KEYS.has(parent.name.text);

      if (known.has(name) && !isCacheKey) {
        found.add(name);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true));

  return found;
};

export const modulesIn = (source: string): Set<string> =>
  new Set(
    ts
      .preProcessFile(source)
      .importedFiles.flatMap(({ fileName }) =>
        fileName.startsWith(SHARED_PACKAGE)
          ? [fileName.slice(SHARED_PACKAGE.length)]
          : []
      )
  );

export const parityProblems = (
  kind: keyof Exemptions,
  uses: Uses,
  exemptions: Exemptions[keyof Exemptions]
): string[] => {
  const single = new Map<string, App>([
    ...[...uses.mobile.difference(uses.web)].map(
      (name) => [name, "mobile"] as const
    ),
    ...[...uses.web.difference(uses.mobile)].map(
      (name) => [name, "web"] as const
    ),
  ]);

  const missing = [...single].flatMap(([name, app]) =>
    exemptions[name]?.only === app
      ? []
      : [`${kind}: ${name} is used by apps/${app} only.`]
  );

  const stale = Object.entries(exemptions).flatMap(([name, { only }]) =>
    single.get(name) === only
      ? []
      : [`${EXEMPTIONS_FILE}: ${kind}."${name}" exempts nothing; remove it.`]
  );

  return [...missing.toSorted(), ...stale.toSorted()];
};

const variablesOf = (css: string, selector: string): Map<string, string> => {
  const [, block = ""] = css.split(`\n${selector} {`);
  const [body = ""] = block.split("\n}");

  return new Map(
    [...body.matchAll(/--(?<name>[\w-]+):\s*(?<value>[^;]+);/gu)].map(
      ({ groups }) => [groups?.name ?? "", groups?.value ?? ""]
    )
  );
};

const resolved = (
  variables: ReadonlyMap<string, string>,
  value: string
): string => {
  const reference = /^var\(--(?<name>[\w-]+)\)$/u.exec(value)?.groups?.name;
  const target = reference && variables.get(reference);

  return target ? resolved(variables, target) : value;
};

const withPercentLightness = (value: string): string =>
  value.replace(
    /^oklch\((?<lightness>[\d.]+) /u,
    (_match, lightness: string) => `oklch(${Number(lightness) * 100}% `
  );

const rgbaOf = (value: string): string | null =>
  Bun.color(withPercentLightness(value), "[rgba]")?.join(" ") ?? null;

const kebabCase = (name: string): string =>
  name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);

const cssNamesOf = (palette: Palette): [string, string][] =>
  Object.entries(paletteSchema.parse(palette)).flatMap(([name, shades]) =>
    Object.entries(shades).map(([shade, value]): [string, string] => [
      shade === "" ? kebabCase(name) : `${kebabCase(name)}-${shade}`,
      value,
    ])
  );

export const colorMismatches = (
  css: string,
  palettes: Record<"dark" | "light", Palette>
): string[] => {
  const light = variablesOf(css, ":root");
  const dark = new Map([...light, ...variablesOf(css, ".dark")]);

  return (["light", "dark"] as const).flatMap((theme) => {
    const variables = theme === "light" ? light : dark;

    return cssNamesOf(palettes[theme]).flatMap(([name, mobile]) => {
      const declared = variables.get(name);

      if (declared === undefined) {
        return [];
      }

      const web = resolved(variables, declared);
      const rgba = rgbaOf(web);

      return rgba !== null && rgba === rgbaOf(mobile)
        ? []
        : [
            `colors: --${name} in the ${theme} theme is ${web} on the web and ${mobile} on mobile.`,
          ];
    });
  });
};

const knownProcedures = (): Set<string> => {
  const { paths } = openApiSchema.parse(
    JSON.parse(readFileSync(OPENAPI_FILE, "utf-8"))
  );

  return new Set(
    Object.values(paths).flatMap((methods) =>
      Object.values(methods).map(({ operationId }) => operationId)
    )
  );
};

const usesOf = (app: App, known: ReadonlySet<string>) => {
  const modules = new Set<string>();
  const procedures = new Set<string>();

  for (const file of new Glob(`apps/${app}/src/**/*.{ts,tsx}`).scanSync(".")) {
    if (IGNORED_SOURCE.test(file)) {
      continue;
    }

    const source = readFileSync(file, "utf-8");

    for (const name of modulesIn(source)) {
      modules.add(name);
    }

    for (const name of proceduresIn(file, source, known)) {
      procedures.add(name);
    }
  }

  return { modules, procedures };
};

const main = () => {
  const exemptions = parseExemptions(readFileSync(EXEMPTIONS_FILE, "utf-8"));

  const known = knownProcedures();
  const mobile = usesOf("mobile", known);
  const web = usesOf("web", known);

  const usage = (["procedures", "modules"] as const).flatMap((kind) =>
    parityProblems(
      kind,
      { mobile: mobile[kind], web: web[kind] },
      exemptions[kind]
    )
  );

  const colors = colorMismatches(readFileSync(STYLES_FILE, "utf-8"), COLORS);

  for (const problem of [...usage, ...colors]) {
    console.error(problem);
  }

  if (usage.length > 0) {
    console.error(`\n${MESSAGE}`);
  }

  if (colors.length > 0) {
    console.error(
      `\nKeep ${STYLES_FILE} and apps/mobile/src/shared/config/tokens.ts on the same values.`
    );
  }

  if (usage.length > 0 || colors.length > 0) {
    process.exit(1);
  }
};

if (import.meta.main) {
  main();
}
