import { useState } from "react";
import { View } from "react-native";
import type { DimensionValue } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { FormatValue } from "./chart-summary";
import { linePath } from "./line-geometry";
import { domainOf, linearScale } from "./scale";

const INSET = 2;
const STROKE = 1.8;

export const Sparkline = ({
  accessibilityLabel,
  color,
  formatValue,
  height = 32,
  values,
  width = "100%",
}: {
  accessibilityLabel: string;
  color: string;
  formatValue: FormatValue;
  height?: number;
  values: readonly number[];
  width?: DimensionValue;
}) => {
  const [measured, setMeasured] = useState(0);
  const toX = linearScale(
    { max: values.length - 1, min: 0 },
    INSET,
    measured - INSET
  );

  const toY = linearScale(domainOf(values, false), height - INSET, INSET);

  return (
    <View
      accessibilityLabel={[
        accessibilityLabel,
        ...values.slice(-1).map(formatValue),
      ].join(". ")}
      accessibilityRole="image"
      accessible
      onLayout={({ nativeEvent }) => setMeasured(nativeEvent.layout.width)}
      style={{ height, width }}
    >
      {measured > 0 ? (
        <Svg height={height} width={measured}>
          <Path
            d={linePath(
              values.map((y, x) => ({ x, y })),
              toX,
              toY
            )}
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={STROKE}
          />
        </Svg>
      ) : null}
    </View>
  );
};
