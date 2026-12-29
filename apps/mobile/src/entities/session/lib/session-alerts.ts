import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";

export const warnSessionStaysOpen = (): Promise<"read"> => {
  const { promise, resolve } = Promise.withResolvers<"read">();
  const close = () => resolve("read");

  Alert.alert(
    m.mobile_sign_out_unrevoked_title(),
    m.mobile_sign_out_unrevoked_text(),
    [{ onPress: close, text: m.mobile_sign_out_understood() }],
    { onDismiss: close }
  );

  return promise;
};
