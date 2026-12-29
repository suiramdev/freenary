import type { SankeyFlow, SankeyNode } from "@freenary/app-model/sankey-flow";

export interface PlacedNode extends SankeyNode {
  readonly column: number;
  readonly height: number;
  readonly x: number;
  readonly y: number;
}

export interface PlacedLink {
  readonly color: string;
  readonly path: string;
  readonly source: string;
  readonly target: string;
  readonly value: number;
}

export interface SankeyLayout {
  readonly links: PlacedLink[];
  readonly nodes: PlacedNode[];
}

export const NODE_WIDTH = 10;

const LABEL_SLOT = 32;
const SLOT_GAP = 4;
const LEAST_NODE_HEIGHT = 2;
const LEAST_HEIGHT = 210;
const FLOW_HEIGHT = 90;
const SCALE_STEPS = 40;

const slotHeight = (value: number, scale: number): number =>
  Math.max(value * scale + LEAST_NODE_HEIGHT, LABEL_SLOT);

const columnHeight = (nodes: readonly SankeyNode[], scale: number): number =>
  nodes.reduce((sum, node) => sum + slotHeight(node.value, scale), 0) +
  SLOT_GAP * Math.max(nodes.length - 1, 0);

export const sankeyHeight = ({ columns }: Pick<SankeyFlow, "columns">) =>
  Math.max(
    LEAST_HEIGHT,
    ...columns.map(
      (nodes) => nodes.length * (LABEL_SLOT + SLOT_GAP) + FLOW_HEIGHT
    )
  );

const scaleFor = (columns: SankeyFlow["columns"], height: number): number => {
  const largest = Math.max(
    0,
    ...columns.map((nodes) => nodes.reduce((sum, node) => sum + node.value, 0))
  );

  if (largest === 0) {
    return 0;
  }

  let low = 0;
  let high = height / largest;

  for (let step = 0; step < SCALE_STEPS; step += 1) {
    const middle = (low + high) / 2;

    if (columns.every((nodes) => columnHeight(nodes, middle) <= height)) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return low;
};

const placeColumn = (
  nodes: readonly SankeyNode[],
  {
    column,
    height,
    scale,
    x,
  }: Record<"column" | "height" | "scale" | "x", number>
): PlacedNode[] => {
  let top = (height - columnHeight(nodes, scale)) / 2;

  return nodes.map((node) => {
    const slot = slotHeight(node.value, scale);
    const nodeHeight = Math.max(node.value * scale, LEAST_NODE_HEIGHT);
    const y = top + (slot - nodeHeight) / 2;

    top += slot + SLOT_GAP;

    return { ...node, column, height: nodeHeight, x, y };
  });
};

const ribbon = (
  from: { x: number; y: number },
  to: { x: number; y: number },
  thickness: number
): string => {
  const bend = (from.x + to.x) / 2;
  const [x0, y0, x1, y1, xm] = [from.x, from.y, to.x, to.y, bend].map((value) =>
    value.toFixed(1)
  );

  const [low0, low1] = [from.y + thickness, to.y + thickness].map((value) =>
    value.toFixed(1)
  );

  return `M${x0} ${y0}C${xm} ${y0} ${xm} ${y1} ${x1} ${y1}V${low1}C${xm} ${low1} ${xm} ${low0} ${x0} ${low0}Z`;
};

export const sankeyLayout = (
  { columns, links }: SankeyFlow,
  { height, width }: { height: number; width: number }
): SankeyLayout => {
  const scale = scaleFor(columns, height);
  const stride = (width - NODE_WIDTH) / Math.max(columns.length - 1, 1);
  const nodes = columns.flatMap((column, index) =>
    placeColumn(column, { column: index, height, scale, x: stride * index })
  );

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const order = new Map(nodes.map((node, index) => [node.id, index]));
  const placeOf = (id: string) => order.get(id) ?? 0;
  const leaving = new Map<string, number>();
  const arriving = new Map<string, number>();
  const ordered = links.toSorted(
    (a, b) =>
      placeOf(a.source) - placeOf(b.source) ||
      placeOf(a.target) - placeOf(b.target)
  );

  return {
    links: ordered.flatMap(({ source, target, value }) => {
      const from = byId.get(source);
      const to = byId.get(target);

      if (!(from && to && value > 0)) {
        return [];
      }

      const thickness = value * scale;
      const left = leaving.get(source) ?? 0;
      const arrived = arriving.get(target) ?? 0;

      leaving.set(source, left + thickness);
      arriving.set(target, arrived + thickness);

      return [
        {
          color: to.color,
          path: ribbon(
            { x: from.x + NODE_WIDTH, y: from.y + left },
            { x: to.x, y: to.y + arrived },
            thickness
          ),
          source,
          target,
          value,
        },
      ];
    }),
    nodes,
  };
};

export const sankeyNodeAt = (
  { nodes }: SankeyLayout,
  { x, y }: { x: number; y: number }
): number | null => {
  const columns = [...new Set(nodes.map((node) => node.x))];
  const [nearest] = columns.toSorted(
    (a, b) => Math.abs(a - x) - Math.abs(b - x)
  );

  let found: number | null = null;
  let distance = Number.POSITIVE_INFINITY;

  for (const [index, node] of nodes.entries()) {
    const gap = Math.max(node.y - y, y - (node.y + node.height), 0);

    if (node.x === nearest && gap < distance) {
      found = index;
      distance = gap;
    }
  }

  return found;
};
