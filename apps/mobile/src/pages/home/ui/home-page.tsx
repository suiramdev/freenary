import { heroToneOf } from "@freenary/app-model/home-hero";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { orpc } from "@/shared/api";
import { OfflineBanner } from "@/shared/ui";
import { useToday } from "@/widgets/dashboard";

import { AskBar } from "./ask-bar";
import { BudgetCard } from "./budget-card";
import { DashboardsStrip } from "./dashboards-strip";
import { GoalsCard } from "./goals-card";
import { HomeHero } from "./home-hero";
import { HomeScreen } from "./home-screen";
import { HomeSkeleton } from "./home-skeleton";
import { MoneyFlowCard } from "./money-flow-card";
import { RecentTransactions } from "./recent-transactions";
import { ToCheckBanner } from "./to-check-banner";
import { TrendsCard } from "./trends-card";
import { WelcomeHome } from "./welcome-home";

const FALLBACK_CURRENCY = "EUR";

export const HomePage = () => {
  const today = useToday();
  const [accountId, setAccountId] = useState<string | null>(null);
  const overview = useQuery({
    ...orpc.portfolio.getOverview.queryOptions(),
    meta: { errorShownInline: true },
  });

  const accounts = overview.data?.accounts ?? [];
  const account = accounts.find(({ id }) => id === accountId);
  const tone = account ? heroToneOf(account) : "budget";

  if (overview.data && accounts.length === 0) {
    return <WelcomeHome loadedAt={overview.dataUpdatedAt} />;
  }

  return (
    <HomeScreen
      hero={
        <HomeHero
          account={account}
          accounts={accounts}
          onSelect={setAccountId}
          reportingCurrency={overview.data?.currency ?? FALLBACK_CURRENCY}
          today={today}
          tone={tone}
        />
      }
      tone={tone}
    >
      <OfflineBanner loadedAt={overview.dataUpdatedAt} />
      <AskBar />
      {overview.isPending ? (
        <HomeSkeleton />
      ) : (
        <>
          <ToCheckBanner />
          <DashboardsStrip today={today} />
          <BudgetCard today={today} />
          <TrendsCard today={today} />
          <GoalsCard today={today} />
          <MoneyFlowCard today={today} />
          <RecentTransactions today={today} />
        </>
      )}
    </HomeScreen>
  );
};
