import type { SankeyFlow } from "@freenary/app-model/sankey-flow";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Svg, { Path, Rect } from "react-native-svg";

import { summaryOf } from "./chart-summary";
import type { FormatValue } from "./chart-summary";
import { ChartText } from "./chart-text";
import {
  NODE_WIDTH,
  sankeyHeight,
  sankeyLayout,
  sankeyNodeAt,
} from "./sankey-layout";
import type { PlacedNode, SankeyLayout } from "./sankey-layout";
import { useHold } from "./use-hold";

const LINK_OPACITY = 0.2;
const HELD_LINK_OPACITY = 0.45;
const DIMMED_LINK_OPACITY = 0.07;
const DIMMED = 0.35;
const CORNER = 3;
const LABEL_GAP = 8;
const LABEL_HEIGHT = 32;
const LABEL_SHARE = 0.4;

const styles = StyleSheet.create({
  label: {
    height: LABEL_HEIGHT,
    justifyContent: "center",
    position: "absolute",
  },
  name: { fontSize: 13 },
});

const litNodes = (
  { links, nodes }: SankeyLayout,
  held: number | null
): ReadonlySet<string> | null => {
  const id = held === null ? undefined : nodes[held]?.id;

  return id === undefined
    ? null
    : new Set([
        id,
        ...links.flatMap(({ source, target }) =>
          source === id || target === id ? [source, target] : []
        ),
      ]);
};

const linkOpacity = (
  heldId: string | undefined,
  { source, target }: { source: string; target: string }
): number => {
  if (heldId === undefined) {
    return LINK_OPACITY;
  }

  return source === heldId || target === heldId
    ? HELD_LINK_OPACITY
    : DIMMED_LINK_OPACITY;
};

const NodeLabel = ({
  formatValue,
  isDimmed,
  node,
  onPress,
  room,
}: {
  formatValue: FormatValue;
  isDimmed: boolean;
  node: PlacedNode;
  onPress?: (nodeId: string) => void;
  room: number;
}) => (
  <Pressable
    accessibilityLabel={`${node.label} ${formatValue(node.value)}`}
    accessibilityRole={onPress ? "button" : undefined}
    disabled={!onPress}
    onPress={() => onPress?.(node.id)}
    style={[
      styles.label,
      {
        left: node.x + NODE_WIDTH + LABEL_GAP,
        opacity: isDimmed ? DIMMED : 1,
        top: node.y + node.height / 2 - LABEL_HEIGHT / 2,
        width: room - LABEL_GAP,
      },
    ]}
  >
    <ChartText style={styles.name} tone="default" weight="medium">
      {node.label}
    </ChartText>
    <ChartText>{formatValue(node.value)}</ChartText>
  </Pressable>
);

export const SankeyChart = ({
  accessibilityLabel,
  flow,
  formatValue,
  onNodePress,
}: {
  accessibilityLabel: string;
  flow: SankeyFlow;
  formatValue: FormatValue;
  onNodePress?: (nodeId: string) => void;
}) => {
  const [width, setWidth] = useState(0);
  const height = sankeyHeight(flow);
  const labelRoom = width * LABEL_SHARE;
  const layout = sankeyLayout(flow, { height, width: width - labelRoom });
  const { gesture, held } = useHold((touch) => sankeyNodeAt(layout, touch));
  const heldId = held === null ? undefined : layout.nodes[held]?.id;
  const lit = litNodes(layout, held);
  const stride = (width - labelRoom) / Math.max(flow.columns.length - 1, 1);

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessibilityLabel={
          onNodePress
            ? undefined
            : summaryOf(accessibilityLabel, layout.nodes, formatValue)
        }
        accessibilityRole={onNodePress ? undefined : "image"}
        accessible={!onNodePress}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 ? (
          <>
            <Svg height={height} width={width}>
              {layout.links.map((link) => (
                <Path
                  d={link.path}
                  fill={link.color}
                  fillOpacity={linkOpacity(heldId, link)}
                  key={`${link.source}-${link.target}`}
                />
              ))}
              {layout.nodes.map((node) => (
                <Rect
                  fill={node.color}
                  height={node.height}
                  key={node.id}
                  opacity={lit && !lit.has(node.id) ? DIMMED : 1}
                  rx={Math.min(CORNER, node.height / 2)}
                  width={NODE_WIDTH}
                  x={node.x}
                  y={node.y}
                />
              ))}
            </Svg>
            {layout.nodes.map((node) => (
              <NodeLabel
                formatValue={formatValue}
                isDimmed={lit !== null && !lit.has(node.id)}
                key={node.id}
                node={node}
                onPress={onNodePress}
                room={
                  node.column === flow.columns.length - 1
                    ? labelRoom
                    : stride - NODE_WIDTH
                }
              />
            ))}
          </>
        ) : null}
      </View>
    </GestureDetector>
  );
};
