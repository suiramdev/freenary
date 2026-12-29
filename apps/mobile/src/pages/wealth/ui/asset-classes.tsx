import type { Overview } from "@freenary/app-model/dashboard-outputs";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Card, ProgressBar, Text } from "@/shared/ui";

type AssetClass = Overview["netWorth"]["assetClasses"][number]["assetClass"];

const ASSET_CLASS_LABELS = {
  cash: m.wealth_asset_class_cash,
  investments: m.wealth_asset_class_investments,
  other: m.wealth_asset_class_other,
  property: m.wealth_asset_class_property,
  retirement: m.wealth_asset_class_retirement,
  savings: m.wealth_asset_class_savings,
} satisfies Record<AssetClass, () => string>;

const PERCENT = 100;

const styles = StyleSheet.create({
  card: { gap: 14, paddingVertical: 15 },
  line: { alignItems: "baseline", flexDirection: "row", gap: 8 },
  name: { flex: 1 },
  row: { gap: 6 },
});

const formatShare = (share: number): string =>
  share.toLocaleString(getLocale(), {
    maximumFractionDigits: 1,
    style: "percent",
  });

export const AssetClasses = ({ overview }: { overview: Overview }) => {
  const { assetClasses, assetsMinor, unconvertedAccountCount } =
    overview.netWorth;

  if (assetClasses.length === 0) {
    return null;
  }

  return (
    <Card style={styles.card}>
      {assetClasses.map(({ amountMinor, assetClass }) => {
        const share = assetsMinor > 0 ? amountMinor / assetsMinor : 0;

        return (
          <View accessible key={assetClass} style={styles.row}>
            <View style={styles.line}>
              <Text style={styles.name}>
                {ASSET_CLASS_LABELS[assetClass]()}
              </Text>
              <Text size="footnote" tabular tone="muted">
                {formatShare(share)}
              </Text>
              <Text tabular weight="medium">
                {formatCurrency(amountMinor, overview.currency)}
              </Text>
            </View>
            <ProgressBar percent={share * PERCENT} />
          </View>
        );
      })}
      {unconvertedAccountCount > 0 ? (
        <Text size="footnote" tone="muted">
          {m.unconverted_accounts({ count: unconvertedAccountCount })}
        </Text>
      ) : null}
    </Card>
  );
};
