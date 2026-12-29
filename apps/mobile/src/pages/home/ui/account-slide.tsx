import { accountKindOf } from "@freenary/app-model/home-hero";
import { signedBalanceOf } from "@freenary/domain/account-types";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { accountTotalOf, heldBalancesOf } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { formatCurrency } from "@/shared/lib/format-currency";
import { showToast } from "@/shared/lib/toast";
import { Money, Text } from "@/shared/ui";

import { HeroSlide } from "./hero-slide";

const noteOf = (
  account: PortfolioAccount,
  isEstimate: boolean
): string | undefined => {
  if (account.excluded) {
    return account.exclusionReason
      ? m.home_hero_excluded_reason({ reason: account.exclusionReason })
      : m.home_hero_excluded();
  }

  return isEstimate
    ? m.home_hero_held_as({
        amounts: heldBalancesOf(account)
          .map(({ balanceMinor, currency }) =>
            formatCurrency(balanceMinor, currency)
          )
          .join(" + "),
      })
    : undefined;
};

export const AccountSlide = ({
  account,
  reportingCurrency,
}: {
  account: PortfolioAccount;
  reportingCurrency: string;
}) => {
  const router = useRouter();
  const total = accountTotalOf(account, reportingCurrency);
  const include = useMutation({
    mutationFn: () =>
      client.budget.excludeAccount({ accountId: account.id, excluded: false }),
    onError: () =>
      showToast({
        text: m.bank_account_exclusion_update_error(),
        tone: "error",
      }),
    onSettled: () => invalidateBudgetData(),
  });

  const actionOf = () => {
    if (account.excluded) {
      return {
        isBusy: include.isPending,
        label: m.home_hero_include(),
        onPress: () => include.mutate(),
      };
    }

    return accountKindOf(account) === "invest"
      ? {
          label: m.home_hero_holdings(),
          onPress: () => router.navigate("/wealth"),
        }
      : {
          label: m.home_hero_details(),
          onPress: () =>
            router.push({
              params: { id: account.id },
              pathname: "/account/[id]",
            }),
        };
  };

  return (
    <HeroSlide
      action={actionOf()}
      label={m.home_hero_account_total()}
      note={noteOf(account, total?.isEstimate === true)}
    >
      {total === null ? (
        <Text tone="onHero">{m.home_accounts_no_balance()}</Text>
      ) : (
        <Money
          amountMinor={signedBalanceOf(account.type, total.balanceMinor)}
          currency={total.currency}
          tone="onHero"
        />
      )}
    </HeroSlide>
  );
};
