import type { HeroTone } from "@freenary/app-model/home-hero";
import type { Temporal } from "temporal-polyfill";

import type { PortfolioAccount } from "@/entities/account";
import { Hero } from "@/shared/ui";

import { AccountChips } from "./account-chips";
import { AccountSlide } from "./account-slide";
import { AvailableSlide } from "./available-slide";
import {
  NotificationsButton,
  SearchButton,
  SettingsButton,
} from "./home-buttons";

export const HomeHero = ({
  account,
  accounts,
  onSelect,
  reportingCurrency,
  today,
  tone,
}: {
  account: PortfolioAccount | undefined;
  accounts: readonly PortfolioAccount[];
  onSelect: (accountId: string | null) => void;
  reportingCurrency: string;
  today: Temporal.PlainDate;
  tone: HeroTone;
}) => (
  <Hero
    leading={<SettingsButton />}
    tone={tone}
    trailing={
      <>
        <SearchButton />
        <NotificationsButton />
      </>
    }
  >
    <AccountChips
      accounts={accounts}
      onSelect={onSelect}
      selectedId={account?.id ?? null}
    />
    {account ? (
      <AccountSlide
        account={account}
        key={account.id}
        reportingCurrency={reportingCurrency}
      />
    ) : (
      <AvailableSlide today={today} />
    )}
  </Hero>
);
