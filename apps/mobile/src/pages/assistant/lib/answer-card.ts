import { ASSISTANT_UI } from "@freenary/domain/assistant-ui";
import { createLibrary, createParser } from "@openuidev/lang-core";
import type { ElementNode } from "@openuidev/lang-core";
import { z } from "zod";

const parser = createParser(
  createLibrary({
    components: Object.values(ASSISTANT_UI),
    root: "Card",
  }).toJSONSchema(),
  "Card"
);

const nodeSchema = z.custom<ElementNode>(
  (node) => z.looseObject({ typeName: z.string() }).safeParse(node).success
);

const cardSchema = z.object({
  children: z
    .array(z.union([nodeSchema, z.unknown().transform(() => null)]))
    .default([]),
  title: z.string(),
});

const partSchemas = {
  BarChart: ASSISTANT_UI.BarChart.props,
  DonutChart: ASSISTANT_UI.DonutChart.props,
  LineChart: ASSISTANT_UI.LineChart.props,
  Stat: ASSISTANT_UI.Stat.props,
} as const;

type PartName = keyof typeof partSchemas;

export type CardPart = {
  [Name in PartName]: {
    kind: Name;
    props: z.infer<(typeof partSchemas)[Name]>;
  };
}[PartName];

export type StatPart = Extract<CardPart, { kind: "Stat" }>;

export type SeriesPart = Extract<CardPart, { kind: "BarChart" | "LineChart" }>;

export type DonutPart = Extract<CardPart, { kind: "DonutChart" }>;

export interface AnswerCard {
  isBroken: boolean;
  parts: CardPart[];
  title: string;
}

const isPartName = (name: string): name is PartName =>
  Object.hasOwn(partSchemas, name);

const partOf = (node: ElementNode | null): CardPart[] => {
  if (node === null || !isPartName(node.typeName)) {
    return [];
  }

  const kind = node.typeName;
  const props = partSchemas[kind].safeParse(node.props);

  // SAFETY: the props were parsed with the schema of this very kind.
  return props.success ? [{ kind, props: props.data } as CardPart] : [];
};

export const answerCardOf = (program: string): AnswerCard | null => {
  const { meta, root } = parser.parse(program);
  const card = cardSchema.safeParse(root?.props);

  if (!card.success) {
    return null;
  }

  const parts = card.data.children.flatMap(partOf);

  return {
    isBroken: meta.errors.length > 0 || parts.length === 0,
    parts,
    title: card.data.title,
  };
};
