import type { Overview } from "@freenary/app-model/dashboard-outputs";
import { StyleSheet, View } from "react-native";

import { useSyncAccounts } from "@/features/account-sync";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Hero, HeroButton, Money, Skeleton, Text } from "@/shared/ui";

import { AddMenu } from "./add-menu";

const styles = StyleSheet.create({
  amount: { gap: 8, paddingTop: 8 },
  content: { paddingHorizontal: 4, paddingTop: 14 },
  faded: { marginTop: 2, opacity: 0.86 },
  title: { paddingLeft: 4 },
});

const NetWorth = ({ overview }: { overview: Overview }) => {
  const { currency, netWorth } = overview;
  const { assetsMinor, liabilitiesMinor, netWorthMinor } = netWorth;

  if (netWorthMinor === null) {
    return (
      <Text size="small" style={styles.faded} tone="onHero">
        {m.home_net_worth_empty()}
      </Text>
    );
  }

  const assets = formatCurrency(assetsMinor, currency);

  return (
    <>
      <Money amountMinor={netWorthMinor} currency={currency} tone="onHero" />
      <Text size="small" style={styles.faded} tabular tone="onHero">
        {liabilitiesMinor > 0
          ? m.home_net_worth_assets_and_debts({
              assets,
              debts: formatCurrency(liabilitiesMinor, currency),
            })
          : m.mobile_wealth_assets({ assets })}
      </Text>
    </>
  );
};

export const WealthHero = ({
  isPending,
  overview,
}: {
  isPending: boolean;
  overview: Overview | undefined;
}) => {
  const { isSyncing, sync } = useSyncAccounts();

  return (
    <Hero
      leading={
        <Text
          accessibilityRole="header"
          size="headline"
          style={styles.title}
          tone="onHero"
          weight="semibold"
        >
          {m.nav_wealth()}
        </Text>
      }
      tone="invest"
      trailing={
        <>
          <HeroButton
            disabled={isSyncing}
            icon="sync"
            label={isSyncing ? m.budget_sync_running() : m.budget_sync_now()}
            onPress={() => sync({ force: true })}
          />
          <AddMenu surface="hero" />
        </>
      }
    >
      <View style={styles.content}>
        <Text size="callout" tone="onHero">
          {m.home_net_worth_title()}
        </Text>
        {overview ? <NetWorth overview={overview} /> : null}
        {isPending ? (
          <View style={styles.amount}>
            <Skeleton height={38} onHero radius={12} width={210} />
            <Skeleton height={14} onHero width={250} />
          </View>
        ) : null}
      </View>
    </Hero>
  );
};
