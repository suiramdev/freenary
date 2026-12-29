import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";

export const confirmEditAccess = (
  institution: string,
  onConfirm: () => void
): void => {
  Alert.alert(
    m.bank_edit_access_confirm_title({ institution }),
    m.bank_edit_access_confirm_description({ institution }),
    [
      { style: "cancel", text: m.bank_edit_access_cancel() },
      {
        isPreferred: true,
        onPress: onConfirm,
        text: m.bank_edit_access_confirm({ institution }),
      },
    ]
  );
};

export const confirmDisconnection = (
  { accountCount, institution }: { accountCount: number; institution: string },
  onConfirm: () => void
): void => {
  Alert.alert(
    m.bank_disconnect_confirm_title({ institution }),
    accountCount > 0
      ? m.bank_disconnect_confirm_description({ count: accountCount })
      : m.bank_disconnect_confirm_description_none(),
    [
      { style: "cancel", text: m.bank_disconnect_cancel() },
      {
        onPress: onConfirm,
        style: "destructive",
        text: m.bank_disconnect_confirm(),
      },
    ]
  );
};

export const confirmAccountDeletion = (
  { account, transactionCount }: { account: string; transactionCount: number },
  onConfirm: () => void
): void => {
  Alert.alert(
    m.bank_account_delete_confirm_title({ account }),
    m.bank_account_delete_confirm_description({ count: transactionCount }),
    [
      { style: "cancel", text: m.bank_account_delete_cancel() },
      {
        onPress: onConfirm,
        style: "destructive",
        text: m.bank_account_delete(),
      },
    ]
  );
};
