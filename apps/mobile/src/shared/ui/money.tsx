import { StyleSheet, View } from "react-native";

import {
  formatCurrency,
  formatCurrencyParts,
} from "@/shared/lib/format-currency";

import { Text } from "./text";
import type { TextTone } from "./text";

const styles = StyleSheet.create({
  cents: { fontSize: 23, letterSpacing: -0.2 },
  row: { alignItems: "baseline", flexDirection: "row" },
});

export const Money = ({
  amountMinor,
  currency,
  tone = "default",
}: {
  amountMinor: number;
  currency: string;
  tone?: TextTone;
}) => {
  const { minor, trail, whole } = formatCurrencyParts(amountMinor, currency);

  return (
    <View
      accessibilityLabel={formatCurrency(amountMinor, currency)}
      accessible
      style={styles.row}
    >
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        size="money"
        tabular
        tone={tone}
        weight="semibold"
      >
        {whole}
        <Text
          size="money"
          style={styles.cents}
          tabular
          tone={tone}
          weight="semibold"
        >
          {`${minor}${trail}`}
        </Text>
      </Text>
    </View>
  );
};
