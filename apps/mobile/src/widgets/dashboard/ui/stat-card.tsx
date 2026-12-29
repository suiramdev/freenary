import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { RADIUS, useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

import type { StatValue } from "../model/stat-values";
import type { WidgetQuery } from "../model/widget-query";
import { UnconvertedNote } from "./unconverted-note";
import { WidgetBody } from "./widget-card";

const LOADING_HEIGHT = 62;

const VALUE_TONES = {
  default: "default",
  good: "success",
  over: "destructive",
} as const;

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.group,
    flex: 1,
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});

export const StatCard = ({
  errorMessage,
  label,
  query,
}: {
  errorMessage: string;
  label: string;
  query: WidgetQuery<StatValue | null>;
}) => {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.nativeGroup }]}>
      <Text size="small" tone="muted">
        {label}
      </Text>
      <WidgetBody
        errorMessage={errorMessage}
        loadingHeight={LOADING_HEIGHT}
        loadingLabel={m.widget_stat_loading({ label })}
        query={query}
      >
        {(stat) =>
          stat === null ? (
            <Text size="footnote" tone="muted">
              {m.widget_stat_unavailable()}
            </Text>
          ) : (
            <>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                size="figure"
                tabular
                tone={VALUE_TONES[stat.tone]}
                weight="semibold"
              >
                {stat.value}
              </Text>
              <Text size="footnote" tabular tone="muted">
                {stat.caption}
              </Text>
              <UnconvertedNote counts={stat.unconverted} />
            </>
          )
        }
      </WidgetBody>
    </View>
  );
};
