import { localDayOf } from "@freenary/app-model/calendar-day";
import { instantOf } from "@freenary/app-model/date-boundary";

import { accountTypeLabel } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";

import type { BankConnection, ConnectedAccount } from "./use-connections";

const IBAN_TAIL_LENGTH = 4;

export const connectedAccountLabel = (account: ConnectedAccount): string => {
  const name = account.name ?? accountTypeLabel(account.type);
  const iban = account.iban?.replaceAll(" ", "");

  return iban ? `${name} ·· ${iban.slice(-IBAN_TAIL_LENGTH)}` : name;
};

export const accountsNotSharedOf = (
  connection: BankConnection
): ConnectedAccount[] =>
  connection.accounts.filter((account) => !account.inConsent);

const accountsSummaryOf = (connection: BankConnection): string => {
  const notShared = accountsNotSharedOf(connection).length;
  const shared = connection.accounts.length - notShared;

  if (notShared === 0) {
    return m.bank_account({ count: shared });
  }

  return shared === 0
    ? m.bank_row_no_account_shared({ count: notShared })
    : m.bank_row_accounts_not_shared({
        accounts: m.bank_account({ count: shared }),
        count: notShared,
      });
};

export const connectionSummaryOf = (connection: BankConnection): string => {
  const accounts = accountsSummaryOf(connection);

  if (connection.status !== "ACTIVE") {
    return m.bank_row_reconnect({ accounts });
  }

  return connection.lastSyncedAt
    ? m.bank_row_synced({
        accounts,
        date: localDayOf(instantOf(connection.lastSyncedAt)).toLocaleString(
          getLocale()
        ),
      })
    : m.bank_row_never_synced({ accounts });
};
