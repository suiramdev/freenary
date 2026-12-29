import type { AppRouter } from "@freenary/api/routers/index";
import type { InferRouterOutputs } from "@orpc/server";
import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";

import { accountName, institutionLabel } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { orpc } from "@/shared/api";
import {
  formatCurrency,
  formatDecimalCurrency,
  formatSignedCurrency,
} from "@/shared/lib/format-currency";
import { RowGroup, SectionHeader, Skeleton, Text } from "@/shared/ui";

type Holding =
  InferRouterOutputs<AppRouter>["portfolio"]["listHoldings"]["holdings"][number];

const MAX_QUANTITY_DIGITS = 8;
const SKELETON_HEIGHT = 124;

const styles = StyleSheet.create({
  amounts: { alignItems: "flex-end" },
  content: { gap: 20 },
  header: {
    alignItems: "baseline",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  name: { flex: 1 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 62,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  section: { gap: 10 },
});

const metaOf = ({ currency, quantity, unitCost }: Holding): string => {
  const held = Number(quantity).toLocaleString(getLocale(), {
    maximumFractionDigits: MAX_QUANTITY_DIGITS,
  });

  return unitCost === null
    ? held
    : m.mobile_wealth_holding_meta({
        price: formatDecimalCurrency(Number(unitCost), currency),
        quantity: held,
      });
};

const HoldingRow = ({ holding }: { holding: Holding }) => {
  const {
    currency,
    label,
    unrealisedGainMinor: gain,
    valuationMinor,
  } = holding;

  return (
    <View accessible style={styles.row}>
      <View style={styles.name}>
        <Text weight="medium">{label}</Text>
        <Text size="footnote" tabular tone="muted">
          {metaOf(holding)}
        </Text>
      </View>
      <View style={styles.amounts}>
        <Text tabular weight="medium">
          {formatCurrency(valuationMinor, currency)}
        </Text>
        {gain === null ? null : (
          <Text
            size="footnote"
            tabular
            tone={gain < 0 ? "destructive" : "success"}
          >
            {formatSignedCurrency(gain, currency)}
          </Text>
        )}
      </View>
    </View>
  );
};

const HoldingsList = ({
  accounts,
}: {
  accounts: readonly PortfolioAccount[];
}) => {
  const holdings = useQuery({
    ...orpc.portfolio.listHoldings.queryOptions(),
    meta: { errorShownInline: true },
  });

  if (!holdings.data) {
    return holdings.isError ? (
      <Text size="callout" tone="muted">
        {m.wealth_error()}
      </Text>
    ) : (
      <Skeleton height={SKELETON_HEIGHT} radius={22} />
    );
  }

  const held = Map.groupBy(
    holdings.data.holdings,
    (holding) => holding.accountId
  );

  const holders = accounts.filter(({ id }) => held.has(id));

  if (holders.length === 0) {
    return (
      <Text size="callout" tone="muted">
        {m.wealth_holdings_empty_body()}
      </Text>
    );
  }

  return holders.map((account) => (
    <View key={account.id}>
      <View style={styles.header}>
        <Text size="callout" style={styles.name} weight="semibold">
          {accountName(account)}
        </Text>
        <Text size="footnote" tone="muted">
          {institutionLabel(account)}
        </Text>
      </View>
      <RowGroup>
        {held.get(account.id)?.map((holding) => (
          <HoldingRow holding={holding} key={holding.id} />
        ))}
      </RowGroup>
    </View>
  ));
};

export const Holdings = ({
  accounts,
}: {
  accounts: readonly PortfolioAccount[];
}) => (
  <View style={styles.section}>
    <SectionHeader title={m.wealth_holdings_title()} />
    <View style={styles.content}>
      <HoldingsList accounts={accounts} />
    </View>
  </View>
);
