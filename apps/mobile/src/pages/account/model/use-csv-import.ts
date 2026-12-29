import { MAX_MANUAL_CSV_LENGTH } from "@freenary/domain/manual-transaction";
import { useMutation } from "@tanstack/react-query";
import { getDocumentAsync } from "expo-document-picker";
import { File } from "expo-file-system";
import { Alert } from "react-native";

import { invalidateBudgetData } from "@/entities/transaction";
import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";

import { decodeCsv } from "../lib/decode-csv";
import { csvRefusalOf } from "./csv-refusal";

const CSV_EXAMPLE =
  "date,amount,description,counterparty,category\n2026-12-01,-12.50,Bread,Bakery,groceries";

const CSV_TYPES = [
  "text/csv",
  "text/comma-separated-values",
  "text/plain",
  "public.comma-separated-values-text",
];

const showRefusal = (error: Error) => {
  const { lines, title } = csvRefusalOf(error);

  if (lines === null) {
    showToast({ text: title, tone: "error" });

    return;
  }

  Alert.alert(title, lines);
};

export const useCsvImport = (accountId: string) => {
  const upload = useMutation({
    mutationFn: async (uri: string) =>
      client.portfolio.importManualTransactions({
        accountId,
        csv: decodeCsv(await new File(uri).arrayBuffer()),
      }),
    onError: showRefusal,
    onSettled: () => invalidateBudgetData(),
    onSuccess: ({ imported, skipped }) => {
      showToast({
        text:
          skipped === 0
            ? m.manual_csv_done({ imported })
            : m.manual_csv_done_skipped({ imported, skipped }),
        tone: "success",
      });
    },
  });

  const chooseFile = async () => {
    const { assets } = await getDocumentAsync({ type: CSV_TYPES });
    const file = assets?.[0];

    if (!file) {
      return;
    }

    if ((file.size ?? 0) > MAX_MANUAL_CSV_LENGTH) {
      showToast({ text: m.manual_csv_too_large(), tone: "error" });

      return;
    }

    upload.mutate(file.uri);
  };

  return {
    askForFile: () => {
      Alert.alert(
        m.manual_csv_import(),
        `${m.manual_csv_description()}\n\n${CSV_EXAMPLE}`,
        [
          { style: "cancel", text: m.bank_account_delete_cancel() },
          {
            isPreferred: true,
            onPress: () => {
              void chooseFile();
            },
            text: m.mobile_account_csv_choose(),
          },
        ]
      );
    },
    isImporting: upload.isPending,
  };
};
