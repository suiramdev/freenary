import type { HeroTone } from "@freenary/app-model/home-hero";

export const HERO_TONE_CLASS = {
  budget: "from-hero-budget-from to-hero-budget-to",
  cash: "from-hero-cash-from to-hero-cash-to",
  invest: "from-hero-invest-from to-hero-invest-to",
  neutral: "from-hero-neutral-from to-hero-neutral-to",
  savings: "from-hero-savings-from to-hero-savings-to",
} satisfies Record<HeroTone, string>;
