import landmines from "@interfere/landmines/configs/recommended.json" with { type: "json" };
import { withBaseline } from "outtrue";
import designSystem from "outtrue/configs/recommended.json" with { type: "json" };
import { defineConfig } from "oxlint";
import { oxslop } from "oxslop/config";
import systomic from "systomic/configs/recommended.json" with { type: "json" };
import systomicSuggestions from "systomic/configs/suggestions.json" with { type: "json" };
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";

import calendarDayBaseline from "./lint/calendar-day-baseline.json" with { type: "json" };
import designSystemBaseline from "./lint/design-system-baseline.json" with { type: "json" };
import swallowedRejectionBaseline from "./lint/swallowed-rejection-baseline.json" with { type: "json" };

export default defineConfig(
  withBaseline(
    {
      extends: [
        core,
        designSystem,
        react,
        tanstack,
        oxslop({
          rules: {
            "no-comments": ["error", { allowJsdoc: false }],
            "no-reexport-only-modules": ["error", { allowFiles: ["index.ts"] }],
          },
          strict: true,
        }),
      ],
      ignorePatterns: [
        ...core.ignorePatterns,
        ".claude/**",
        ".cursor/**",
        ".agent/**",
        ".agents/**",
        ".codex/**",
        ".continue/**",
        ".gemini/**",
        ".opencode/**",
        ".pi/**",
        ".roo/**",
        ".windsurf/**",
        "packages/ui/**",
        "apps/web/src/paraglide/**",
        "apps/mobile/src/paraglide/**",
        "apps/mobile/ios/**",
        "apps/mobile/android/**",
        "lint/plugins/**",
      ],
      jsPlugins: [
        "@shadcn/lint",
        "./lint/plugins/freenary.mjs",
        ...landmines.jsPlugins,
        { name: "systomic", specifier: "systomic" },
        {
          name: "caller-address",
          specifier: "./lint/plugins/caller-address.mjs",
        },
        {
          name: "freenary-catch",
          specifier: "./lint/plugins/swallowed-rejection.mjs",
        },
        {
          name: "number-format",
          specifier: "./lint/plugins/number-format.mjs",
        },
        {
          name: "safe-storage",
          specifier: "./lint/plugins/safe-storage.mjs",
        },
      ],
      overrides: [
        {
          files: [
            "apps/web/src/**",
            "packages/api/src/**",
            "packages/app-model/src/**",
            "packages/domain/src/**",
            "apps/mobile/src/**",
          ],
          rules: {
            "freenary/no-local-calendar-math": [
              "error",
              { baseline: calendarDayBaseline },
            ],
          },
        },
        {
          files: [
            "**/*.test.ts",
            "**/*.test.tsx",
            "apps/web/src/shared/lib/calendar-day/**",
            "packages/domain/src/budget-month.ts",
          ],
          rules: {
            "freenary/no-local-calendar-math": "off",
          },
        },
        {
          files: [
            "packages/env/src/caller-address.ts",
            "**/*.test.ts",
            "**/*.test.tsx",
          ],
          rules: {
            "caller-address/no-hand-read-forwarded-header": "off",
          },
        },
        {
          files: ["apps/fumadocs/src/app/api/chat-guard.ts"],
          rules: {
            "caller-address/no-hand-read-forwarded-header": "off",
          },
        },
        {
          files: ["apps/web/src/**"],
          rules: {
            "safe-storage/no-raw-web-storage": "error",
          },
        },
        {
          files: [
            "apps/web/src/shared/lib/browser/safe-storage.ts",
            "**/*.test.ts",
            "**/*.test.tsx",
          ],
          rules: {
            "safe-storage/no-raw-web-storage": "off",
          },
        },
        {
          files: ["apps/mobile/src/app/routes/**"],
          rules: {
            "oxslop/no-reexport-only-modules": "off",
          },
        },
        {
          files: ["apps/mobile/**"],
          rules: {
            "no-restricted-imports": [
              "error",
              {
                patterns: [
                  {
                    allowTypeImports: true,
                    group: ["@freenary/api", "@freenary/api/**"],
                    message:
                      "The app runs on a phone: take shared logic from @freenary/domain, and `import type` anything from @freenary/api.",
                  },
                ],
              },
            ],
            "react/style-prop-object": ["error", { allow: ["StatusBar"] }],
            "systomic/no-hardcoded-values": "off",
          },
        },
        {
          files: ["apps/web/**"],
          rules: {
            "no-restricted-imports": [
              "error",
              {
                patterns: [
                  {
                    allowTypeImports: true,
                    group: [
                      "@freenary/api",
                      "@freenary/api/**",
                      "!@freenary/api/assistant/prompt",
                      "!@freenary/api/assistant/tools",
                    ],
                    message:
                      "The web runs this code in the browser: take shared logic from @freenary/domain, and `import type` anything from @freenary/api.",
                  },
                ],
              },
            ],
          },
        },
        {
          files: ["**/*.test.ts", "**/*.test.tsx"],
          rules: {
            "oxslop/require-safety-comment-for-type-assertion": "off",
          },
        },
        {
          files: [
            "packages/domain/src/number-format.ts",
            "**/*.test.ts",
            "**/*.test.tsx",
          ],
          rules: {
            "number-format/no-direct-intl-number-format": "off",
          },
        },
      ],
      plugins: [
        "eslint",
        "typescript",
        "unicorn",
        "oxc",
        "import",
        "jsdoc",
        "node",
        "promise",
        "react",
        "react-perf",
        "jsx-a11y",
      ],
      rules: {
        ...landmines.rules,
        ...systomic.rules,
        ...systomicSuggestions.rules,
        "caller-address/no-hand-read-forwarded-header": "error",
        "freenary-catch/no-swallowed-rejection": [
          "error",
          { baseline: swallowedRejectionBaseline },
        ],
        "number-format/no-direct-intl-number-format": "error",
        "systomic/letter-spacing": [
          "warn",
          { trackings: { tight: "-0.02em" } },
        ],
        "systomic/prefer-temporal": ["warn", { source: "temporal-polyfill" }],
      },
      settings: {
        "design-system": {
          primitives: "src/components",
        },
        shadcn: {
          componentImports: ["^@/shared/ui(/|$)"],
        },
        systomic: {
          packages: ["@freenary/ui"],
          stylesheets: [
            "src/app/styles/*.css",
            "../../packages/ui/src/styles/globals.css",
          ],
        },
      },
    },
    designSystemBaseline
  )
);
