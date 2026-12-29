import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { Card, Segmented } from "@/shared/ui";

import { MonthTrend } from "./month-trend";
import { NextMonthsTrend } from "./next-months-trend";

type TrendPeriod = "month" | "next";

const styles = StyleSheet.create({ periods: { marginBottom: 12 } });

export const TrendsCard = ({ today }: { today: Temporal.PlainDate }) => {
  const [period, setPeriod] = useState<TrendPeriod>("month");

  return (
    <Card title={m.home_trends_title()}>
      <View style={styles.periods}>
        <Segmented
          label={m.home_trends_view_label()}
          onChange={setPeriod}
          segments={[
            { label: m.home_trends_this_month(), value: "month" },
            { label: m.home_trends_next_months(), value: "next" },
          ]}
          value={period}
        />
      </View>
      {period === "month" ? (
        <MonthTrend today={today} />
      ) : (
        <NextMonthsTrend today={today} />
      )}
    </Card>
  );
};
