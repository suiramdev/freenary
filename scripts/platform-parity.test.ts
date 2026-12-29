import { describe, expect, it } from "bun:test";

import {
  colorMismatches,
  modulesIn,
  parityProblems,
  parseExemptions,
  proceduresIn,
} from "./platform-parity";

const KNOWN = new Set([
  "assistant.deleteConversation",
  "budget.getMerchants",
  "instance.version",
]);

const proceduresOf = (source: string) => [
  ...proceduresIn("fixture.tsx", source, KNOWN),
];

const modulesOf = (source: string) => [...modulesIn(source)];

describe("proceduresIn", () => {
  it("finds a call through the query utils and through the plain client", () => {
    expect(
      proceduresOf(`
        useQuery(orpc.budget.getMerchants.queryOptions({ input }));
        await client.assistant.deleteConversation({ conversationId });
      `)
    ).toEqual(["budget.getMerchants", "assistant.deleteConversation"]);
  });

  it("finds a call split over several lines", () => {
    expect(
      proceduresOf("client\n  .budget\n  .getMerchants({ search })")
    ).toEqual(["budget.getMerchants"]);
  });

  it("finds a call through a client held under another name", () => {
    expect(proceduresOf("ask(() => visited.instance.version())")).toEqual([
      "instance.version",
    ]);
  });

  it("ignores a cache key, which shows nothing to the user", () => {
    expect(
      proceduresOf(`
        invalidate({ queryKey: orpc.budget.getMerchants.key() });
        read(orpc.budget.getMerchants.queryKey({ input }));
      `)
    ).toEqual([]);
  });

  it("ignores names that are not procedures, strings and types", () => {
    expect(
      proceduresOf(`
        orpc.budget.key();
        authClient.twoFactor.enable();
        const text = "client.budget.getMerchants";
        type Answer = ReturnType<typeof client.budget.getMerchants>;
      `)
    ).toEqual([]);
  });
});

describe("modulesIn", () => {
  it("finds values, types and re-exports of the shared package", () => {
    expect(
      modulesOf(`
        import { merchantName } from "@freenary/app-model/merchant-name";
        import type { FilterDraft } from "@freenary/app-model/filter-draft";
        export { countryName } from "@freenary/app-model/countries";
      `)
    ).toEqual(["merchant-name", "filter-draft", "countries"]);
  });

  it("ignores every other package", () => {
    expect(
      modulesOf('import { sumOf } from "@freenary/domain/money";')
    ).toEqual([]);
  });
});

describe("parityProblems", () => {
  const uses = {
    mobile: new Set(["shared", "mobile-extra"]),
    web: new Set(["shared", "web-extra"]),
  };

  it("reports what a single app uses", () => {
    expect(parityProblems("procedures", uses, {})).toEqual([
      "procedures: mobile-extra is used by apps/mobile only.",
      "procedures: web-extra is used by apps/web only.",
    ]);
  });

  it("accepts an exemption that names the app using it", () => {
    expect(
      parityProblems("procedures", uses, {
        "mobile-extra": { only: "mobile", reason: "No screen on the web." },
        "web-extra": { only: "web", reason: "Set up in the browser." },
      })
    ).toEqual([]);
  });

  it("rejects an exemption for something both apps or neither app uses", () => {
    expect(
      parityProblems(
        "modules",
        { mobile: new Set(["shared"]), web: new Set(["shared"]) },
        {
          removed: { only: "web", reason: "Deleted since." },
          shared: { only: "web", reason: "Mobile caught up." },
        }
      )
    ).toEqual([
      'platform-parity.json: modules."removed" exempts nothing; remove it.',
      'platform-parity.json: modules."shared" exempts nothing; remove it.',
    ]);
  });

  it("rejects an exemption that names the wrong app", () => {
    expect(
      parityProblems(
        "modules",
        { mobile: new Set(["swapped"]), web: new Set() },
        { swapped: { only: "web", reason: "It moved to the other app." } }
      )
    ).toEqual([
      "modules: swapped is used by apps/mobile only.",
      'platform-parity.json: modules."swapped" exempts nothing; remove it.',
    ]);
  });
});

describe("parseExemptions", () => {
  it("refuses an exemption without a reason", () => {
    expect(() =>
      parseExemptions(
        JSON.stringify({
          modules: {},
          procedures: { "instance.claim": { only: "web", reason: " " } },
        })
      )
    ).toThrow();
  });

  it("refuses an app that does not exist", () => {
    expect(() =>
      parseExemptions(
        JSON.stringify({
          modules: {},
          procedures: {
            "instance.claim": { only: "desktop", reason: "Later." },
          },
        })
      )
    ).toThrow();
  });
});

describe("colorMismatches", () => {
  const css = `
:root {
  --brand-pink: #db2777;
  --primary: var(--brand-pink);
  --border: oklch(0.922 0 0);
  --chart-blue: oklch(62.3% 0.214 259.815);
  --category-blue-alt: #23459d;
}

.dark {
  --border: oklch(1 0 0 / 10%);
}
`;

  const light = {
    border: "#e5e5e5",
    category: { "blue-alt": "#23459d" },
    chartBlue: "#2b7fff",
    primary: "#db2777",
  };

  const dark = { ...light, border: "rgba(255, 255, 255, 0.1)" };

  it("accepts the same colours written in different formats", () => {
    expect(colorMismatches(css, { dark, light })).toEqual([]);
  });

  it("reports the theme, the token and both values", () => {
    expect(
      colorMismatches(css, { dark: { ...dark, border: "#e5e5e5" }, light })
    ).toEqual([
      "colors: --border in the dark theme is oklch(1 0 0 / 10%) on the web and #e5e5e5 on mobile.",
    ]);
  });

  it("reports a nested colour", () => {
    expect(
      colorMismatches(css, {
        dark,
        light: { ...light, category: { "blue-alt": "#000000" } },
      })
    ).toEqual([
      "colors: --category-blue-alt in the light theme is #23459d on the web and #000000 on mobile.",
    ]);
  });

  it("ignores a colour that only mobile has", () => {
    expect(
      colorMismatches(css, { dark, light: { ...light, nativeTint: "#000000" } })
    ).toEqual([]);
  });
});
