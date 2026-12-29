import { signedBalanceOf } from "@freenary/domain/account-types";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import {
  accountName,
  accountTotalOf,
  accountKindLabel,
  heldBalancesOf,
  institutionLabel,
  syncedLabel,
} from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import type { BankConnection } from "@/features/bank-connection";
import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import { Hero, HeroButton, Money, Skeleton, Text } from "@/shared/ui";

const styles = StyleSheet.create({
  amount: { gap: 8 },
  content: { paddingHorizontal: 4, paddingTop: 12 },
  faded: { opacity: 0.88 },
});

const subtitleOf = (
  account: PortfolioAccount,
  connection: BankConnection | undefined
): string => {
  if (account.isManual) {
    return m.mobile_account_type_line({
      status: m.manual_account_institution(),
      type: accountKindLabel(account),
    });
  }

  const institution = institutionLabel(account);

  if (!connection) {
    return institution;
  }

  return m.mobile_account_type_line({
    status:
      connection.status === "ACTIVE"
        ? syncedLabel(connection.lastSyncedAt)
        : m.mobile_wealth_sign_in_again(),
    type: institution,
  });
};

const heldLine = (
  {
    balanceMinor,
    convertedBalanceMinor,
    currency,
  }: ReturnType<typeof heldBalancesOf>[number],
  reportingCurrency: string
): string => {
  const amount = formatCurrency(balanceMinor, currency);

  if (currency === reportingCurrency) {
    return amount;
  }

  return convertedBalanceMinor === null
    ? `${amount} · ${m.account_balances_no_rate()}`
    : `${amount} ≈ ${formatCurrency(convertedBalanceMinor, reportingCurrency)}`;
};

const AccountFacts = ({
  account,
  connection,
  reportingCurrency,
}: {
  account: PortfolioAccount;
  connection: BankConnection | undefined;
  reportingCurrency: string;
}) => {
  const total = accountTotalOf(account, reportingCurrency);
  const held = heldBalancesOf(account);
  const lines = [subtitleOf(account, connection)];

  if (held.length > 1 || total?.isEstimate) {
    lines.push(...held.map((balance) => heldLine(balance, reportingCurrency)));
  }

  if (total?.isEstimate) {
    lines.push(m.account_balance_estimate());
  }

  if (account.excluded) {
    lines.push(
      account.exclusionReason
        ? m.budget_transaction_excluded_reason({
            reason: account.exclusionReason,
          })
        : m.bank_account_excluded_status()
    );
  }

  return (
    <>
      {total === null ? (
        <Text tone="onHero">{m.home_accounts_no_balance()}</Text>
      ) : (
        <Money
          amountMinor={signedBalanceOf(account.type, total.balanceMinor)}
          currency={total.currency}
          tone="onHero"
        />
      )}
      {lines.map((line) => (
        <Text
          key={line}
          size="small"
          style={styles.faded}
          tabular
          tone="onHero"
        >
          {line}
        </Text>
      ))}
    </>
  );
};

export const AccountHero = ({
  account,
  connection,
  isPending,
  reportingCurrency,
}: {
  account: PortfolioAccount | undefined;
  connection: BankConnection | undefined;
  isPending: boolean;
  reportingCurrency: string;
}) => {
  const router = useRouter();

  const openSettings = (id: string) =>
    router.push({ params: { id }, pathname: "/account/[id]/settings" });

  const buttons = () => {
    if (!account) {
      return null;
    }

    return (
      <>
        {account.isManual ? null : (
          <HeroButton
            icon="filter"
            label={m.mobile_account_filter()}
            onPress={() =>
              showTransactions({
                filters: [
                  { field: "account", operator: "is", values: [account.id] },
                ],
              })
            }
          />
        )}
        <HeroButton
          icon="more-horizontal"
          label={m.mobile_account_menu()}
          onPress={() => openSettings(account.id)}
        />
      </>
    );
  };

  return (
    <Hero
      leading={
        <HeroButton
          icon="chevron-left"
          label={m.mobile_account_not_found_back()}
          onPress={() => router.back()}
        />
      }
      title={account ? accountName(account) : m.nav_bank_account()}
      tone={account?.isManual ? "neutral" : "cash"}
      trailing={buttons()}
    >
      <View style={styles.content}>
        {account ? (
          <AccountFacts
            account={account}
            connection={connection}
            reportingCurrency={reportingCurrency}
          />
        ) : null}
        {isPending ? (
          <View style={styles.amount}>
            <Skeleton height={38} onHero radius={12} width={190} />
            <Skeleton height={14} onHero width={220} />
          </View>
        ) : null}
      </View>
    </Hero>
  );
};
