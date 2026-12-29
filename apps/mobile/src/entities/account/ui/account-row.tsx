import type { PortfolioAccount } from "@freenary/app-model/portfolio-account";
import {
  accountTotalOf,
  heldBalancesOf,
} from "@freenary/app-model/portfolio-account";
import { signedBalanceOf } from "@freenary/domain/account-types";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, Text } from "@/shared/ui";

import {
  accountBalanceLabel,
  accountName,
  accountKindLabel,
} from "../model/account-text";

const styles = StyleSheet.create({
  amount: { alignItems: "flex-end", flexShrink: 0 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 60,
    paddingLeft: 16,
    paddingRight: 14,
    paddingVertical: 8,
  },
  text: { flex: 1, gap: 1 },
});

const metaOf = (account: PortfolioAccount): string =>
  account.excluded
    ? `${accountKindLabel(account)} · ${m.settings_bank_account_excluded_badge()}`
    : accountKindLabel(account);

const SCREENS = {
  account: { params: {}, pathname: "/account/[id]" },
  "settings-sheet": {
    params: { presentation: "sheet" },
    pathname: "/account/[id]/settings",
  },
} as const;

export const AccountRow = ({
  account,
  isStale = false,
  meta = metaOf(account),
  opens = "account",
  reportingCurrency,
}: {
  account: PortfolioAccount;
  isStale?: boolean;
  meta?: string;
  opens?: keyof typeof SCREENS;
  reportingCurrency: string;
}) => {
  const colors = useColors();
  const router = useRouter();
  const total = accountTotalOf(account, reportingCurrency);
  const currencyCount = heldBalancesOf(account).length;
  const isNegative =
    total !== null && signedBalanceOf(account.type, total.balanceMinor) < 0;

  const balance =
    accountBalanceLabel(account, reportingCurrency) ??
    m.home_accounts_no_balance();

  const balanceTone = isNegative ? "destructive" : "default";

  return (
    <Pressable
      accessibilityLabel={`${accountName(account)}, ${meta}, ${balance}`}
      accessibilityRole="button"
      onPress={() => {
        const { params, pathname } = SCREENS[opens];

        router.push({ params: { ...params, id: account.id }, pathname });
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text numberOfLines={2} weight="medium">
          {accountName(account)}
        </Text>
        <Text size="footnote" tone="muted">
          {meta}
        </Text>
      </View>
      <View style={styles.amount}>
        <Text
          tabular
          tone={isStale || total === null ? "muted" : balanceTone}
          weight="medium"
        >
          {total === null ? "—" : balance}
        </Text>
        {currencyCount > 1 ? (
          <Text size="footnote" tone="muted">
            {m.account_currency_count({ count: currencyCount })}
          </Text>
        ) : null}
      </View>
      <Icon color={colors.mutedForeground} name="chevron-right" size={17} />
    </Pressable>
  );
};
