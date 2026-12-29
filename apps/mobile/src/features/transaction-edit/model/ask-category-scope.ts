import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";

export const askCategoryScope = (
  merchant: string,
  onChoose: (applyToMerchant: boolean) => void
): void => {
  Alert.alert(
    m.budget_category_scope_title({ merchant }),
    m.budget_category_scope_description({ merchant }),
    [
      {
        isPreferred: true,
        onPress: () => onChoose(true),
        text: m.budget_category_scope_all(),
      },
      {
        onPress: () => onChoose(false),
        text: m.budget_category_scope_only_this(),
      },
      { style: "cancel", text: m.budget_category_scope_cancel() },
    ],
    { cancelable: true }
  );
};
