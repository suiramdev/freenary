import { Effect } from "effect";
import { useRouter } from "expo-router";
import { openAuthSessionAsync } from "expo-web-browser";
import { useState } from "react";
import { Platform } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { BANK_CALLBACK_URL, bankCallbackHref } from "../lib/bank-link";
import { answersReceived } from "./exchange-bank-answer";
import type { BankConnection, BankInstitution } from "./use-connections";

const ANDROID_LINK_DELAY_MS = 800;

const requestConsent = (
  consent: () => Promise<{ url: string }>
): Promise<string | null> =>
  Effect.runPromise(
    Effect.tryPromise(consent).pipe(
      Effect.map(({ url }) => url),
      Effect.tapError((failure) =>
        Effect.logWarning("The bank did not open", failure)
      ),
      Effect.orElseSucceed(() => null)
    )
  );

export const useBankAccess = ({
  isReplacing = false,
}: { isReplacing?: boolean } = {}) => {
  const router = useRouter();
  const [openingId, setOpeningId] = useState<string | null>(null);

  const openBank = async (
    id: string,
    institution: string,
    consent: () => Promise<{ url: string }>
  ): Promise<void> => {
    setOpeningId(id);
    const answersBefore = answersReceived();
    const url = await requestConsent(consent);

    if (url === null) {
      showToast({ text: m.bank_connect_error({ institution }), tone: "error" });
      setOpeningId(null);

      return;
    }

    const session = await openAuthSessionAsync(url, BANK_CALLBACK_URL);

    setOpeningId(null);

    if (Platform.OS === "android") {
      await Effect.runPromise(Effect.sleep(ANDROID_LINK_DELAY_MS));

      if (session.type === "success" || answersReceived() > answersBefore) {
        return;
      }
    }

    if (session.type !== "success") {
      showToast({ text: m.bank_callback_declined(), tone: "info" });

      return;
    }

    const href = bankCallbackHref(session.url);

    if (isReplacing) {
      router.replace(href);
    } else {
      router.push(href);
    }
  };

  return {
    connect: (bank: BankInstitution) =>
      openBank(bank.id, bank.name, () =>
        client.bankConnection.startConnection({
          bankCountry: bank.country,
          institutionId: bank.id,
          locale: getLocale(),
          returnTo: "mobile",
        })
      ),
    openingId,
    reconnect: (connection: Pick<BankConnection, "id" | "institutionName">) =>
      openBank(connection.id, connection.institutionName, () =>
        client.bankConnection.reconnect({
          connectionId: connection.id,
          locale: getLocale(),
          returnTo: "mobile",
        })
      ),
  };
};
