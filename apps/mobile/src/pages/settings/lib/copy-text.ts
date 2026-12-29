import { setStringAsync } from "expo-clipboard";

import { showToast } from "@/shared/lib/toast";

export const copyText = async (
  text: string,
  confirmation: string
): Promise<void> => {
  await setStringAsync(text);
  showToast({ text: confirmation, tone: "success" });
};
