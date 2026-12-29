import { useRouter } from "expo-router";

import { AccountRow } from "@/entities/account";
import { m } from "@/paraglide/messages.js";
import { Card, RowGroup } from "@/shared/ui";

import { useOverview } from "../model/queries";
import { WidgetBody, WidgetNote, WidgetSection } from "./widget-card";

const LOADING_HEIGHT = 180;

export const AccountsWidget = ({ title }: { title?: string }) => {
  const router = useRouter();

  return (
    <WidgetSection title={title ?? m.home_accounts_title()}>
      <WidgetBody
        errorMessage={m.home_accounts_error()}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.home_accounts_loading()}
        query={useOverview()}
      >
        {({ accounts, currency }) =>
          accounts.length === 0 ? (
            <Card>
              <WidgetNote
                action={{
                  label: m.widget_accounts_connect(),
                  onPress: () => router.push("/connect-bank"),
                }}
              >
                {m.widget_accounts_empty()}
              </WidgetNote>
            </Card>
          ) : (
            <RowGroup>
              {accounts.map((account) => (
                <AccountRow
                  account={account}
                  key={account.id}
                  reportingCurrency={currency}
                />
              ))}
            </RowGroup>
          )
        }
      </WidgetBody>
    </WidgetSection>
  );
};
