import { SAVING_CATEGORIES } from "@freenary/domain/account-types";
import { GOAL_ACCOUNT_TYPES } from "@freenary/domain/savings-goals";
import { useQuery } from "@tanstack/react-query";

import { accountName, institutionLabel } from "@/entities/account";
import type { PortfolioAccount } from "@/entities/account";
import { useCategoryLabel } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { formatCurrency } from "@/shared/lib/format-currency";
import { FormPicker, FormRow, FormSection } from "@/shared/ui";

import { toggleAccount } from "../model/goal-draft";
import type { GoalDraft } from "../model/goal-draft";

const GOAL_TYPES = new Set<string>(GOAL_ACCOUNT_TYPES);

const balanceOf = ({
  balanceMinor,
  currency,
}: PortfolioAccount): string | undefined =>
  balanceMinor === null || currency === null
    ? undefined
    : formatCurrency(balanceMinor, currency);

const accountsFooter = (hasAccounts: boolean, isMissing: boolean): string => {
  if (!hasAccounts) {
    return m.goals_accounts_none();
  }

  return isMissing ? m.goals_error_accounts() : m.goals_accounts_description();
};

export const FollowedSection = ({
  draft: { accountIds, category, follows },
  isMissing,
  onChange,
}: {
  draft: GoalDraft;
  isMissing: boolean;
  onChange: (patch: Partial<GoalDraft>) => void;
}) => {
  const labelOf = useCategoryLabel();
  const overview = useQuery(orpc.portfolio.getOverview.queryOptions());

  if (follows === "category") {
    return (
      <FormSection footer={m.goals_category_description()}>
        <FormPicker
          label={m.goals_field_category()}
          onChange={(next) => onChange({ category: next })}
          options={SAVING_CATEGORIES.map((listed) => ({
            label: labelOf(listed),
            value: listed,
          }))}
          value={category}
        />
      </FormSection>
    );
  }

  if (!overview.data) {
    return null;
  }

  const accounts = overview.data.accounts.filter(({ type }) =>
    GOAL_TYPES.has(type)
  );

  const names = accounts.map(accountName);

  return (
    <FormSection
      footer={accountsFooter(accounts.length > 0, isMissing)}
      isFooterError={isMissing && accounts.length > 0}
    >
      {accounts.map((account) => (
        <FormRow
          accessory={accountIds.includes(account.id) ? "check" : "none"}
          detail={
            names.indexOf(accountName(account)) ===
            names.lastIndexOf(accountName(account))
              ? undefined
              : institutionLabel(account)
          }
          key={account.id}
          label={accountName(account)}
          onPress={() =>
            onChange({ accountIds: toggleAccount(accountIds, account.id) })
          }
          value={balanceOf(account)}
        />
      ))}
    </FormSection>
  );
};
